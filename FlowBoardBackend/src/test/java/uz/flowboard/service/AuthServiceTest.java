package uz.flowboard.service;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AuthServiceTest {
    @Test
    void rejectsJwtSecretsShorterThan32Bytes() {
        AuthService authService = new AuthService();
        ReflectionTestUtils.setField(authService, "jwtSecret", "too-short");

        assertThrows(IllegalStateException.class, authService::validateJwtSecret);
    }

    @Test
    void acceptsJwtSecretsAtLeast32BytesLong() {
        AuthService authService = new AuthService();
        ReflectionTestUtils.setField(authService, "jwtSecret", "test-only-signing-secret-with-32-bytes");

        assertDoesNotThrow(authService::validateJwtSecret);
    }
}
