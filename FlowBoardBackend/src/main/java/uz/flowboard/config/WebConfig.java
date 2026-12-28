package uz.flowboard.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Value("${flowboard.cors.origins:http://localhost:5173,http://127.0.0.1:5173}")
    private String origins;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        String[] list = origins.split(",");
        for (int i = 0; i < list.length; i++) {
            list[i] = list[i].trim();
        }
        registry.addMapping("/api/**")
                .allowedOrigins(list)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
