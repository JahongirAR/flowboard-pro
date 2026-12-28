package uz.flowboard.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import uz.flowboard.model.*;
import uz.flowboard.repository.*;
import uz.flowboard.service.AuthService;
import uz.flowboard.service.TaskService;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
@ConditionalOnProperty(prefix = "flowboard.demo-data", name = "enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {
    private final UserRepository userRepo;
    private final ProjectRepository projectRepo;
    private final SprintRepository sprintRepo;
    private final TaskRepository taskRepo;
    private final CommentRepository commentRepo;
    private final ActivityLogRepository activityRepo;
    private final AuthService authService;
    private final TaskService taskService;

    public DataSeeder(UserRepository userRepo, ProjectRepository projectRepo, SprintRepository sprintRepo,
                      TaskRepository taskRepo, CommentRepository commentRepo, ActivityLogRepository activityRepo,
                      AuthService authService, TaskService taskService) {
        this.userRepo = userRepo;
        this.projectRepo = projectRepo;
        this.sprintRepo = sprintRepo;
        this.taskRepo = taskRepo;
        this.commentRepo = commentRepo;
        this.activityRepo = activityRepo;
        this.authService = authService;
        this.taskService = taskService;
    }

    private String day(int offset) {
        return LocalDate.now().plusDays(offset).toString();
    }

    private String hoursAgo(long h) {
        return Instant.now().minus(h, ChronoUnit.HOURS).toString();
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0) return;

        String demoHash = authService.hashPassword("Demo1234!");
        userRepo.saveAll(List.of(
                new User("u-jahongir", "Jahongir Abduvahobov", "demo@flowboard.dev", demoHash, "admin", "Lead Full-Stack Engineer", "#7c3aed", hoursAgo(720)),
                new User("u-malika", "Malika Karimova", "malika@flowboard.dev", demoHash, "member", "Senior Product Designer", "#ec4899", hoursAgo(700)),
                new User("u-sardor", "Sardor Rahimov", "sardor@flowboard.dev", demoHash, "member", "Java Backend Architect", "#06b6d4", hoursAgo(690)),
                new User("u-dilnoza", "Dilnoza Toshmatova", "dilnoza@flowboard.dev", demoHash, "member", "QA & DevOps Engineer", "#f59e0b", hoursAgo(680))
        ));

        projectRepo.saveAll(List.of(
                new Project("p-flow", "FLOW", "FlowBoard Core Platform", "Java Spring Boot REST API, Kanban workflow engine, and aurora design system.", "#7c3aed", "u-jahongir", 12, hoursAgo(500), hoursAgo(2)),
                new Project("p-mob", "MOB", "Mobile App v2.0", "Cross-platform companion app with offline sync, push notifications, and quick capture.", "#0ea5e9", "u-malika", 8, hoursAgo(460), hoursAgo(5)),
                new Project("p-api", "API", "Cloud API & Billing", "Multi-tenant Spring Security API, webhooks, rate limiting, and subscription metering.", "#10b981", "u-sardor", 6, hoursAgo(420), hoursAgo(3))
        ));

        sprintRepo.saveAll(List.of(
                new Sprint("s-flow-1", "p-flow", "Sprint 13 — Java Migration", "Migrate backend to Java 21 + Spring Boot 3.2 + JPA + H2 persistence.", "completed", day(-21), day(-7), hoursAgo(360)),
                new Sprint("s-flow-2", "p-flow", "Sprint 14 — Aurora UI & Kanban", "Ship upgraded aurora design system, drag-and-drop Kanban board, and velocity charts.", "active", day(-6), day(8), hoursAgo(220)),
                new Sprint("s-mob-1", "p-mob", "Mobile Sprint 4 — Offline Engine", "Implement conflict-free local cache and background sync queue.", "active", day(-4), day(10), hoursAgo(180)),
                new Sprint("s-api-1", "p-api", "API Sprint 7 — Webhooks & Observability", "Deliver signed webhooks with retry backoff and Actuator metrics.", "planned", day(5), day(19), hoursAgo(120))
        ));

        List<Task> tasks = List.of(
                t("t-flow-1", "p-flow", "s-flow-1", "FLOW-1", "Design Aurora dark/light color token system", "Craft layered obsidian surfaces, specular borders, electric violet-cyan accents, and WCAG AA contrast ratios.", "done", "high", 0, "u-malika", "u-jahongir", 5, day(-10), List.of("design", "ui"), List.of(st("st-1", "Audit dark mode contrast", true), st("st-2", "Build semantic CSS tokens", true)), 260),
                t("t-flow-2", "p-flow", "s-flow-1", "FLOW-2", "Implement Java 21 Spring Boot JWT & PBKDF2 Auth", "Zero external JWT dependency: salted PBKDF2WithHmacSHA256 hashing and timing-safe HMAC-SHA256 tokens.", "done", "urgent", 1, "u-sardor", "u-jahongir", 8, day(-9), List.of("java", "security"), List.of(st("st-3", "Write AuthService unit tests", true), st("st-4", "Add stateless SecurityFilter", true)), 250),
                t("t-flow-3", "p-flow", "s-flow-1", "FLOW-3", "Configure Spring Data JPA & persistent H2 storage", "Persist all entities to file-based H2 in PostgreSQL compatibility mode with automated startup seeding.", "done", "high", 2, "u-sardor", "u-jahongir", 5, day(-8), List.of("java", "database"), List.of(), 240),
                t("t-flow-4", "p-flow", "s-flow-2", "FLOW-4", "Drag-and-drop Kanban board with WIP & glow indicators", "Support native HTML5 drag-and-drop across 5 columns with optimistic updates backed by PATCH /api/tasks/{id}/move.", "in_progress", "urgent", 0, "u-jahongir", "u-malika", 8, day(2), List.of("frontend", "feature"), List.of(st("st-5", "Drop zone glow rings", true), st("st-6", "Persist ordering in Spring Boot", true), st("st-7", "Polish subtask progress bar", false)), 120),
                t("t-flow-5", "p-flow", "s-flow-2", "FLOW-5", "Command Palette (Ctrl/Cmd + K) instant search", "Jump across projects, tasks, and quick actions effortlessly from anywhere in the workspace.", "review", "medium", 0, "u-malika", "u-jahongir", 5, day(1), List.of("frontend", "ux"), List.of(st("st-8", "Match keys, titles, labels", true)), 96),
                t("t-flow-6", "p-flow", "s-flow-2", "FLOW-6", "Executive analytics dashboard with Recharts gradients", "Interactive sprint velocity bars, status distribution donut, workload metrics, and upcoming deadline cards.", "done", "high", 3, "u-jahongir", "u-malika", 5, day(0), List.of("analytics", "ui"), List.of(), 88),
                t("t-flow-7", "p-flow", "s-flow-2", "FLOW-7", "Subtask checklist & persistent comment threads", "Inline checklist toggles, progress calculation, and live comment stream inside task modal.", "review", "medium", 1, "u-dilnoza", "u-malika", 3, day(3), List.of("feature", "ui"), List.of(), 72),
                t("t-flow-8", "p-flow", "s-flow-2", "FLOW-8", "Full workspace JSON export endpoint", "Allow admins to export users, projects, sprints, and hydrated tasks as downloadable JSON backup.", "todo", "low", 0, "u-sardor", "u-jahongir", 3, day(6), List.of("java", "feature"), List.of(), 60),
                t("t-flow-9", "p-flow", "s-flow-2", "FLOW-9", "GitHub Actions CI for Maven + Vite", "Automatically run mvn test (JDK 21) and frontend TypeScript/Vite production builds on every push.", "in_progress", "medium", 1, "u-dilnoza", "u-sardor", 3, day(-1), List.of("devops", "ci"), List.of(st("st-14", "Add Maven cache step", true), st("st-15", "Add Node 22 build job", false)), 54),
                t("t-flow-10", "p-flow", null, "FLOW-10", "Spring WebSocket live presence cursors", "Broadcast real-time Kanban board moves to active teammates via STOMP over WebSocket.", "backlog", "low", 0, null, "u-jahongir", 13, null, List.of("java", "realtime"), List.of(), 48),
                t("t-flow-11", "p-flow", "s-flow-2", "FLOW-11", "Multi-facet filter bar on Kanban & List views", "Filter simultaneously by keyword, sprint, priority, and assignee with instant reset.", "todo", "medium", 1, "u-malika", "u-jahongir", 3, day(4), List.of("frontend", "ux"), List.of(), 36),
                t("t-flow-12", "p-flow", null, "FLOW-12", "Markdown preview in task descriptions", "Render headings, checklists, and fenced code blocks cleanly inside the task details modal.", "backlog", "low", 1, null, "u-malika", 3, null, List.of("ui", "docs"), List.of(), 20),

                t("t-mob-1", "p-mob", "s-mob-1", "MOB-1", "Offline task cache & sync retry queue", "Queue offline task edits locally and reconcile gracefully once network returns.", "in_progress", "urgent", 0, "u-sardor", "u-malika", 8, day(3), List.of("mobile", "feature"), List.of(), 180),
                t("t-mob-2", "p-mob", "s-mob-1", "MOB-2", "Biometric sign-in screen (FaceID / Fingerprint)", "Design and implement biometric prompt with secure PIN fallback.", "done", "high", 0, "u-malika", "u-jahongir", 5, day(-2), List.of("design", "security"), List.of(), 165),
                t("t-mob-3", "p-mob", "s-mob-1", "MOB-3", "Push notification preferences sheet", "Per-project mute toggles for mentions, moves, and deadline alerts.", "todo", "medium", 0, "u-dilnoza", "u-malika", 3, day(5), List.of("mobile", "ux"), List.of(), 140),
                t("t-mob-4", "p-mob", "s-mob-1", "MOB-4", "Quick voice-to-task capture prototype", "Transcribe short voice memos into structured task titles and priorities.", "backlog", "low", 0, "u-jahongir", "u-malika", 8, null, List.of("feature", "mobile"), List.of(), 110),
                t("t-mob-5", "p-mob", "s-mob-1", "MOB-5", "Swipe gestures for fast Kanban status change", "Swipe cards right for Done or left for In Progress.", "review", "medium", 0, "u-malika", "u-jahongir", 5, day(1), List.of("ui", "mobile"), List.of(), 80),
                t("t-mob-6", "p-mob", "s-mob-1", "MOB-6", "Fix Android keyboard overlap on comment input", "Keep sticky comment composer visible above software keyboard.", "todo", "high", 1, "u-dilnoza", "u-sardor", 2, day(-1), List.of("bug", "mobile"), List.of(), 40),
                t("t-mob-7", "p-mob", null, "MOB-7", "Home screen widget for daily top 3 tasks", "Compact iOS and Android widgets displaying urgent assigned work.", "backlog", "low", 1, null, "u-malika", 5, null, List.of("mobile", "feature"), List.of(), 32),
                t("t-mob-8", "p-mob", "s-mob-1", "MOB-8", "Reduce cold app startup below 900ms", "Lazy-load analytics charts and optimize initial bundle split.", "done", "high", 1, "u-jahongir", "u-dilnoza", 5, day(-4), List.of("performance"), List.of(), 150),

                t("t-api-1", "p-api", "s-api-1", "API-1", "Signed webhook dispatcher with retry backoff", "Sign outbound payloads via HMAC-SHA256 and retry up to 5 times with exponential backoff.", "todo", "urgent", 0, "u-sardor", "u-jahongir", 8, day(7), List.of("java", "backend"), List.of(), 100),
                t("t-api-2", "p-api", "s-api-1", "API-2", "Sliding-window rate limiter interceptor", "Protect auth and mutation endpoints against abuse with per-user quotas.", "in_progress", "high", 0, "u-sardor", "u-dilnoza", 5, day(4), List.of("security", "java"), List.of(), 85),
                t("t-api-3", "p-api", "s-api-1", "API-3", "OpenAPI 3.1 interactive Swagger docs", "Generate live documentation for all Spring Boot REST endpoints.", "todo", "medium", 1, "u-jahongir", "u-sardor", 3, day(10), List.of("docs", "backend"), List.of(), 62),
                t("t-api-4", "p-api", null, "API-4", "Audit log retention & cold archiver job", "Archive activity records older than 180 days with Spring @Scheduled.", "backlog", "low", 0, "u-dilnoza", "u-sardor", 5, null, List.of("devops", "database"), List.of(), 44),
                t("t-api-5", "p-api", "s-api-1", "API-5", "Health & readiness endpoints (/api/health)", "Expose runtime, Java version, uptime, and database status for orchestrators.", "done", "high", 0, "u-dilnoza", "u-sardor", 2, day(-3), List.of("devops", "java"), List.of(), 120),
                t("t-api-6", "p-api", "s-api-1", "API-6", "Usage-based billing metering service", "Track active seats and API volume per workspace for monthly invoices.", "review", "medium", 0, "u-sardor", "u-jahongir", 8, day(5), List.of("backend", "feature"), List.of(), 28)
        );
        taskRepo.saveAll(tasks);

        commentRepo.saveAll(List.of(
                new Comment("c-1", "t-flow-4", "u-malika", "The new aurora violet-cyan glow borders look super sharp in dark mode!", hoursAgo(18), hoursAgo(18)),
                new Comment("c-2", "t-flow-4", "u-jahongir", "Connected drag-and-drop directly to the Java Spring Boot PATCH /api/tasks/{id}/move endpoint.", hoursAgo(10), hoursAgo(10)),
                new Comment("c-3", "t-flow-2", "u-sardor", "PBKDF2WithHmacSHA256 + HMAC JWT verified cleanly with JUnit & MockMvc tests.", hoursAgo(6), hoursAgo(6)),
                new Comment("c-4", "t-flow-9", "u-dilnoza", "Both Maven (JDK 21) and Vite production builds are green locally.", hoursAgo(4), hoursAgo(4))
        ));

        activityRepo.saveAll(List.of(
                new ActivityLog(UUID.randomUUID().toString(), "p-flow", "t-flow-2", "u-sardor", "completed", "task", "FLOW-2", "Migrated auth service to Java 21 Spring Boot", hoursAgo(2)),
                new ActivityLog(UUID.randomUUID().toString(), "p-flow", "t-flow-6", "u-jahongir", "moved", "task", "FLOW-6", "Moved upgraded Aurora charts to Done", hoursAgo(4)),
                new ActivityLog(UUID.randomUUID().toString(), "p-flow", "t-flow-5", "u-malika", "moved", "task", "FLOW-5", "Submitted Command Palette for review", hoursAgo(6)),
                new ActivityLog(UUID.randomUUID().toString(), "p-api", "t-api-6", "u-sardor", "moved", "task", "API-6", "Billing metering ready for review", hoursAgo(8)),
                new ActivityLog(UUID.randomUUID().toString(), "p-flow", "t-flow-4", "u-jahongir", "commented", "task", "FLOW-4", "Updated Kanban drag persistence note", hoursAgo(10)),
                new ActivityLog(UUID.randomUUID().toString(), "p-mob", "t-mob-2", "u-malika", "moved", "task", "MOB-2", "Completed biometric login design", hoursAgo(19))
        ));
    }

    private Task t(String id, String projectId, String sprintId, String key, String title, String desc,
                   String status, String priority, int pos, String assigneeId, String reporterId,
                   int pts, String due, List<String> labels, List<Map<String, Object>> subtasks, long createdAgo) {
        Task task = new Task();
        task.setId(id);
        task.setProjectId(projectId);
        task.setSprintId(sprintId);
        task.setKey(key);
        task.setTitle(title);
        task.setDescription(desc);
        task.setStatus(status);
        task.setPriority(priority);
        task.setPosition(pos);
        task.setAssigneeId(assigneeId);
        task.setReporterId(reporterId);
        task.setStoryPoints(pts);
        task.setDueDate(due);
        task.setLabelsJson(taskService.toJson(labels));
        task.setSubtasksJson(taskService.toJson(subtasks));
        task.setCreatedAt(hoursAgo(createdAgo));
        task.setUpdatedAt(hoursAgo(Math.max(1, createdAgo / 3)));
        return task;
    }

    private Map<String, Object> st(String id, String title, boolean completed) {
        return Map.of("id", id, "title", title, "completed", completed);
    }
}
