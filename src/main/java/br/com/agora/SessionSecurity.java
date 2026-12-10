package br.com.agora;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Component
public class SessionSecurity {
    private static final long SESSION_MILLIS = 14L * 24 * 60 * 60 * 1000;
    private static final int SCRYPT_N = 1 << 14;
    private static final int SCRYPT_R = 8;
    private static final int SCRYPT_P = 1;
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder URL_DECODER = Base64.getUrlDecoder();
    private final byte[] secret;
    private final ObjectMapper mapper;
    private final JdbcTemplate jdbc;
    private final boolean secureCookie;

    public SessionSecurity(@Value("${SESSION_SECRET:}") String secret,
                           @Value("${NODE_ENV:production}") String environment,
                           ObjectMapper mapper, JdbcTemplate jdbc) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.mapper = mapper;
        this.jdbc = jdbc;
        this.secureCookie = "production".equalsIgnoreCase(environment);
        if (this.secureCookie && secret.length() < 32) {
            throw new IllegalStateException("Em produção, SESSION_SECRET deve ter pelo menos 32 caracteres.");
        }
    }

    public boolean configured() { return secret.length >= 32; }

    public String hashPassword(String password) {
        byte[] salt = new byte[16];
        RANDOM.nextBytes(salt);
        byte[] derived = scrypt(password.getBytes(StandardCharsets.UTF_8), salt, SCRYPT_N, SCRYPT_R, SCRYPT_P, 64);
        return "scrypt$" + hex(salt) + "$" + hex(derived);
    }

    public boolean verifyPassword(String password, String encoded) {
        try {
            String[] pieces = encoded == null ? new String[0] : encoded.split("\\$");
            if (pieces.length != 3 || !"scrypt".equals(pieces[0])) return false;
            byte[] salt = fromHex(pieces[1]);
            byte[] expected = fromHex(pieces[2]);
            byte[] actual = scrypt(password.getBytes(StandardCharsets.UTF_8), salt, SCRYPT_N, SCRYPT_R, SCRYPT_P, expected.length);
            return MessageDigest.isEqual(expected, actual);
        } catch (RuntimeException error) {
            return false;
        }
    }

    public String sessionToken(UUID userId) {
        try {
            Map<String, Object> payloadData = new LinkedHashMap<>();
            UUID sessionId = UUID.randomUUID();
            long expiresAt = System.currentTimeMillis() + SESSION_MILLIS;
            payloadData.put("sub", userId.toString());
            payloadData.put("sid", sessionId.toString());
            payloadData.put("exp", expiresAt);
            jdbc.update("INSERT INTO agora_sessions(id,user_id,expires_at) VALUES (?,?,to_timestamp(? / 1000.0))", sessionId, userId, expiresAt);
            String payload = URL_ENCODER.encodeToString(mapper.writeValueAsBytes(payloadData));
            return payload + "." + URL_ENCODER.encodeToString(hmac(payload));
        } catch (Exception error) {
            throw new IllegalStateException("Não foi possível criar a sessão.", error);
        }
    }

    public UUID readSession(HttpServletRequest request) {
        if (!configured()) return null;
        String cookieHeader = request.getHeader("Cookie");
        if (cookieHeader == null) return null;
        String token = Arrays.stream(cookieHeader.split(";"))
                .map(String::trim)
                .filter(part -> part.startsWith("agora_session="))
                .map(part -> part.substring("agora_session=".length()))
                .findFirst().orElse(null);
        if (token == null) return null;
        try {
            String[] pieces = token.split("\\.");
            if (pieces.length != 2 || !MessageDigest.isEqual(URL_DECODER.decode(pieces[1]), hmac(pieces[0]))) return null;
            Map<String, Object> data = mapper.readValue(URL_DECODER.decode(pieces[0]), new TypeReference<>() {});
            if (!(data.get("sub") instanceof String sub) || !(data.get("sid") instanceof String sid) ||
                    !(data.get("exp") instanceof Number exp) || exp.longValue() <= System.currentTimeMillis()) return null;
            UUID sessionId = UUID.fromString(sid);
            UUID userId = UUID.fromString(sub);
            Boolean active = jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM agora_sessions WHERE id=? AND user_id=? AND expires_at>now())", Boolean.class, sessionId, userId);
            return Boolean.TRUE.equals(active) ? userId : null;
        } catch (Exception error) {
            return null;
        }
    }

    public String cookie(UUID userId) {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from("agora_session", sessionToken(userId))
                .path("/").httpOnly(true).sameSite("Lax").maxAge(SESSION_MILLIS / 1000);
        if (secureCookie) builder.secure(true);
        return builder.build().toString();
    }

    public String clearCookie() {
        ResponseCookie.ResponseCookieBuilder builder = ResponseCookie.from("agora_session", "")
                .path("/").httpOnly(true).sameSite("Lax").maxAge(0);
        if (secureCookie) builder.secure(true);
        return builder.build().toString();
    }

    public void revoke(HttpServletRequest request) {
        String cookieHeader = request.getHeader("Cookie");
        if (cookieHeader == null) return;
        Arrays.stream(cookieHeader.split(";")).map(String::trim).filter(part -> part.startsWith("agora_session="))
                .map(part -> part.substring("agora_session=".length())).findFirst().ifPresent(token -> {
                    try {
                        String[] pieces = token.split("\\.");
                        if (pieces.length != 2 || !MessageDigest.isEqual(URL_DECODER.decode(pieces[1]), hmac(pieces[0]))) return;
                        Map<String, Object> data = mapper.readValue(URL_DECODER.decode(pieces[0]), new TypeReference<>() {});
                        if (data.get("sid") instanceof String sid) jdbc.update("DELETE FROM agora_sessions WHERE id=?", UUID.fromString(sid));
                    } catch (Exception ignored) { }
                });
    }

    public String fingerprint(String value) {
        return URL_ENCODER.encodeToString(hmac(value));
    }

    private byte[] hmac(String message) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return mac.doFinal(message.getBytes(StandardCharsets.UTF_8));
        } catch (Exception error) {
            throw new IllegalStateException("Não foi possível assinar a sessão.", error);
        }
    }

    // Implementação RFC 7914 para manter compatibilidade com os hashes scrypt já salvos pelo Node.js.
    private static byte[] scrypt(byte[] password, byte[] salt, int n, int r, int p, int length) {
        int blockSize = 128 * r;
        byte[] b = pbkdf2(password, salt, p * blockSize);
        for (int i = 0; i < p; i++) {
            byte[] block = Arrays.copyOfRange(b, i * blockSize, (i + 1) * blockSize);
            block = romix(block, n, r);
            System.arraycopy(block, 0, b, i * blockSize, blockSize);
        }
        return pbkdf2(password, b, length);
    }

    private static byte[] pbkdf2(byte[] password, byte[] salt, int length) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(password, "HmacSHA256"));
            ByteArrayOutputStream output = new ByteArrayOutputStream(length);
            for (int block = 1; output.size() < length; block++) {
                mac.update(salt);
                mac.update(ByteBuffer.allocate(4).order(ByteOrder.BIG_ENDIAN).putInt(block).array());
                output.write(mac.doFinal());
            }
            return Arrays.copyOf(output.toByteArray(), length);
        } catch (Exception error) {
            throw new IllegalStateException("Não foi possível processar a senha.", error);
        }
    }

    private static byte[] romix(byte[] block, int n, int r) {
        byte[] x = block.clone();
        byte[][] v = new byte[n][];
        for (int i = 0; i < n; i++) {
            v[i] = x.clone();
            x = blockMix(x, r);
        }
        int integerOffset = (2 * r - 1) * 64;
        for (int i = 0; i < n; i++) {
            long integer = 0;
            for (int j = 0; j < 8; j++) integer |= (long) (x[integerOffset + j] & 0xff) << (8 * j);
            int index = (int) (integer & (n - 1));
            for (int j = 0; j < x.length; j++) x[j] ^= v[index][j];
            x = blockMix(x, r);
        }
        return x;
    }

    private static byte[] blockMix(byte[] block, int r) {
        byte[] x = Arrays.copyOfRange(block, (2 * r - 1) * 64, 2 * r * 64);
        byte[] y = new byte[block.length];
        for (int i = 0; i < 2 * r; i++) {
            int offset = i * 64;
            for (int j = 0; j < 64; j++) x[j] ^= block[offset + j];
            x = salsa208(x);
            System.arraycopy(x, 0, y, offset, 64);
        }
        byte[] result = new byte[block.length];
        for (int i = 0; i < r; i++) {
            System.arraycopy(y, (2 * i) * 64, result, i * 64, 64);
            System.arraycopy(y, (2 * i + 1) * 64, result, (i + r) * 64, 64);
        }
        return result;
    }

    private static byte[] salsa208(byte[] input) {
        int[] original = new int[16];
        int[] x = new int[16];
        ByteBuffer buffer = ByteBuffer.wrap(input).order(ByteOrder.LITTLE_ENDIAN);
        for (int i = 0; i < 16; i++) original[i] = x[i] = buffer.getInt();
        for (int i = 0; i < 8; i += 2) {
            x[ 4] ^= Integer.rotateLeft(x[ 0] + x[12], 7); x[ 8] ^= Integer.rotateLeft(x[ 4] + x[ 0], 9);
            x[12] ^= Integer.rotateLeft(x[ 8] + x[ 4],13); x[ 0] ^= Integer.rotateLeft(x[12] + x[ 8],18);
            x[ 9] ^= Integer.rotateLeft(x[ 5] + x[ 1], 7); x[13] ^= Integer.rotateLeft(x[ 9] + x[ 5], 9);
            x[ 1] ^= Integer.rotateLeft(x[13] + x[ 9],13); x[ 5] ^= Integer.rotateLeft(x[ 1] + x[13],18);
            x[14] ^= Integer.rotateLeft(x[10] + x[ 6], 7); x[ 2] ^= Integer.rotateLeft(x[14] + x[10], 9);
            x[ 6] ^= Integer.rotateLeft(x[ 2] + x[14],13); x[10] ^= Integer.rotateLeft(x[ 6] + x[ 2],18);
            x[ 3] ^= Integer.rotateLeft(x[15] + x[11], 7); x[ 7] ^= Integer.rotateLeft(x[ 3] + x[15], 9);
            x[11] ^= Integer.rotateLeft(x[ 7] + x[ 3],13); x[15] ^= Integer.rotateLeft(x[11] + x[ 7],18);
            x[ 1] ^= Integer.rotateLeft(x[ 0] + x[ 3], 7); x[ 2] ^= Integer.rotateLeft(x[ 1] + x[ 0], 9);
            x[ 3] ^= Integer.rotateLeft(x[ 2] + x[ 1],13); x[ 0] ^= Integer.rotateLeft(x[ 3] + x[ 2],18);
            x[ 6] ^= Integer.rotateLeft(x[ 5] + x[ 4], 7); x[ 7] ^= Integer.rotateLeft(x[ 6] + x[ 5], 9);
            x[ 4] ^= Integer.rotateLeft(x[ 7] + x[ 6],13); x[ 5] ^= Integer.rotateLeft(x[ 4] + x[ 7],18);
            x[11] ^= Integer.rotateLeft(x[10] + x[ 9], 7); x[ 8] ^= Integer.rotateLeft(x[11] + x[10], 9);
            x[ 9] ^= Integer.rotateLeft(x[ 8] + x[11],13); x[10] ^= Integer.rotateLeft(x[ 9] + x[ 8],18);
            x[12] ^= Integer.rotateLeft(x[15] + x[14], 7); x[13] ^= Integer.rotateLeft(x[12] + x[15], 9);
            x[14] ^= Integer.rotateLeft(x[13] + x[12],13); x[15] ^= Integer.rotateLeft(x[14] + x[13],18);
        }
        ByteBuffer output = ByteBuffer.allocate(64).order(ByteOrder.LITTLE_ENDIAN);
        for (int i = 0; i < 16; i++) output.putInt(x[i] + original[i]);
        return output.array();
    }

    private static String hex(byte[] data) {
        StringBuilder result = new StringBuilder(data.length * 2);
        for (byte value : data) result.append(String.format("%02x", value & 0xff));
        return result.toString();
    }

    private static byte[] fromHex(String value) {
        if (value.length() % 2 != 0) throw new IllegalArgumentException("Hex inválido");
        byte[] result = new byte[value.length() / 2];
        for (int i = 0; i < result.length; i++) result[i] = (byte) Integer.parseInt(value.substring(i * 2, i * 2 + 2), 16);
        return result;
    }
}
