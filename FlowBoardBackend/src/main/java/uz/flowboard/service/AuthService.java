package uz.flowboard.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import uz.flowboard.model.User;

import javax.crypto.Mac;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;

@Service
public class AuthService {
    private static final int ITERATIONS = 65536;
    private static final int KEY_LENGTH = 256;
    private static final SecureRandom RANDOM = new SecureRandom();
    private final ObjectMapper mapper = new ObjectMapper();

    @Value("${flowboard.jwt.secret}")
    private String jwtSecret;

    @Value("${flowboard.jwt.ttl-seconds:604800}")
    private long ttlSeconds;

    public record AuthClaims(String userId, String email, String role, long exp) {}

    @PostConstruct
    void validateJwtSecret() {
        if (jwtSecret == null || jwtSecret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("JWT_SECRET must contain at least 32 bytes");
        }
    }

    public String hashPassword(String password) {
        try {
            byte[] salt = new byte[16];
            RANDOM.nextBytes(salt);
            PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, ITERATIONS, KEY_LENGTH);
            byte[] hash = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
            return HexFormat.of().formatHex(salt) + ":" + HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new IllegalStateException("Password hashing failed", e);
        }
    }

    public boolean verifyPassword(String password, String storedHash) {
        try {
            String[] parts = storedHash.split(":");
            if (parts.length != 2) return false;
            byte[] salt = HexFormat.of().parseHex(parts[0]);
            byte[] expected = HexFormat.of().parseHex(parts[1]);
            PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, ITERATIONS, KEY_LENGTH);
            byte[] actual = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
            return MessageDigest.isEqual(expected, actual);
        } catch (Exception e) {
            return false;
        }
    }

    public String signToken(User user) {
        try {
            String header = b64Url(mapper.writeValueAsBytes(Map.of("alg", "HS256", "typ", "JWT")));
            long exp = Instant.now().getEpochSecond() + ttlSeconds;
            Map<String, Object> payloadMap = Map.of(
                    "userId", user.getId(),
                    "email", user.getEmail(),
                    "role", user.getRole(),
                    "exp", exp
            );
            String payload = b64Url(mapper.writeValueAsBytes(payloadMap));
            String sig = hmacSha256(header + "." + payload);
            return header + "." + payload + "." + sig;
        } catch (Exception e) {
            throw new IllegalStateException("JWT signing failed", e);
        }
    }

    public AuthClaims verifyToken(String token) {
        try {
            if (token == null || token.isBlank()) return null;
            String[] parts = token.split("\\.");
            if (parts.length != 3) return null;
            String expectedSig = hmacSha256(parts[0] + "." + parts[1]);
            if (!MessageDigest.isEqual(expectedSig.getBytes(StandardCharsets.UTF_8), parts[2].getBytes(StandardCharsets.UTF_8))) {
                return null;
            }
            byte[] decoded = Base64.getUrlDecoder().decode(parts[1]);
            Map<String, Object> map = mapper.readValue(decoded, new TypeReference<>() {});
            long exp = ((Number) map.get("exp")).longValue();
            if (exp < Instant.now().getEpochSecond()) return null;
            String userId = String.valueOf(map.get("userId"));
            String email = String.valueOf(map.get("email"));
            String role = String.valueOf(map.get("role"));
            return new AuthClaims(userId, email, role, exp);
        } catch (Exception e) {
            return null;
        }
    }

    private String hmacSha256(String data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return b64Url(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
    }

    private String b64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
