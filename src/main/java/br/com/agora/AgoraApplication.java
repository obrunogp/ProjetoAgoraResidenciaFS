package br.com.agora;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import javax.sql.DataSource;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

@SpringBootApplication
public class AgoraApplication {
    public static void main(String[] args) {
        SpringApplication.run(AgoraApplication.class, args);
    }

    @Bean
    ObjectMapper compatibilityObjectMapper() {
        return new ObjectMapper();
    }

    @Bean(destroyMethod = "close")
    DataSource dataSource(@Value("${DATABASE_URL:}") String databaseUrl) {
        if (databaseUrl.isBlank()) throw new IllegalStateException("Configure DATABASE_URL no arquivo .env para conectar o PostgreSQL.");
        HikariConfig config = new HikariConfig();
        config.setMaximumPoolSize(10);
        config.setPoolName("agora-postgres");
        if (databaseUrl.startsWith("jdbc:postgresql:")) {
            config.setJdbcUrl(databaseUrl);
        } else {
            URI uri = URI.create(databaseUrl);
            String host = uri.getHost();
            if (host == null) throw new IllegalArgumentException("DATABASE_URL não contém um host válido.");
            if (host.contains(":")) host = "[" + host + "]";
            String jdbcUrl = "jdbc:postgresql://" + host + (uri.getPort() > 0 ? ":" + uri.getPort() : "") + uri.getRawPath();
            if (uri.getRawQuery() != null) jdbcUrl += "?" + uri.getRawQuery();
            config.setJdbcUrl(jdbcUrl);
            String rawUserInfo = uri.getRawUserInfo();
            if (rawUserInfo != null) {
                int separator = rawUserInfo.indexOf(':');
                String user = separator < 0 ? rawUserInfo : rawUserInfo.substring(0, separator);
                String password = separator < 0 ? "" : rawUserInfo.substring(separator + 1);
                config.setUsername(decodeUriPart(user));
                config.setPassword(decodeUriPart(password));
            }
        }
        return new HikariDataSource(config);
    }

    private static String decodeUriPart(String value) {
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }
}
