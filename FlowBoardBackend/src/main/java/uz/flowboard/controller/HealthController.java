package uz.flowboard.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.lang.management.ManagementFactory;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {
    @GetMapping
    public Map<String, Object> health() {
        long uptimeSeconds = ManagementFactory.getRuntimeMXBean().getUptime() / 1000;
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("status", "ok");
        res.put("service", "flowboard-pro-java-api");
        res.put("framework", "Spring Boot 3.2.5");
        res.put("javaVersion", System.getProperty("java.version"));
        res.put("timestamp", Instant.now().toString());
        res.put("uptimeSeconds", uptimeSeconds);
        return res;
    }
}
