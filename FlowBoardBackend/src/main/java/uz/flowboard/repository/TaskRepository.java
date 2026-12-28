package uz.flowboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.flowboard.model.Task;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, String> {
    List<Task> findByProjectId(String projectId);
    List<Task> findBySprintId(String sprintId);
    List<Task> findByProjectIdAndStatusOrderByPositionAscUpdatedAtDesc(String projectId, String status);
    List<Task> findAllByOrderByPositionAscUpdatedAtDesc();
}
