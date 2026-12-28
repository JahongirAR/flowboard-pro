package uz.flowboard.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThat;

class DataSeederTest {
    private final ApplicationContextRunner contextRunner = new ApplicationContextRunner()
            .withUserConfiguration(DataSeeder.class);

    @Test
    void demoSeederIsDisabledUnlessExplicitlyEnabled() {
        contextRunner.run(context -> assertThat(context).doesNotHaveBean(DataSeeder.class));
    }
}
