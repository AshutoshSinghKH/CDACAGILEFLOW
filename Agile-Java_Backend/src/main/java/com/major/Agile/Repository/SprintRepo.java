package com.major.Agile.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.major.Agile.Entity.Sprint;

public interface SprintRepo extends JpaRepository<Sprint, Long> {
	
	 List<Sprint> findByProjectId(Long projectId);

	Optional<Sprint> findByTitleAndProject_Id(String title, Long projectId);

}
