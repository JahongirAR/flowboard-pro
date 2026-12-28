package uz.flowboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.flowboard.model.ActivityLog;
import java.util.List;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, String> {
    List<ActivityLog> findAllByOrderByCreatedAtDesc();
    List<ActivityLog> findByProjectIdOrderByCreatedAtDesc(String projectId);
}
