package com.major.Agile.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.major.Agile.Entity.Project;



public interface ProjectRepo extends JpaRepository<Project, Long> {

	Project findByTitle(String title);
	
	// Custom query methods can be added here if needed
	// For example, to find projects by a specific user or status
	// List<Project> findByUser(User user);
	// List<Project> findByStatus(ProjectStatus status);

}
