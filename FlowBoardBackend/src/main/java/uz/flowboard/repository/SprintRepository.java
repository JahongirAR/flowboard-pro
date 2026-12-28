package uz.flowboard.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.flowboard.model.Sprint;
import java.util.List;

public interface SprintRepository extends JpaRepository<Sprint, String> {
    List<Sprint> findByProjectIdOrderByCreatedAtDesc(String projectId);
    List<Sprint> findAllByOrderByCreatedAtDesc();
    List<Sprint> findAllByOrderByStartDateAsc();
    List<Sprint> findByProjectIdOrderByStartDateAsc(String projectId);
    List<Sprint> findByProjectIdAndStatus(String projectId, String status);
}
