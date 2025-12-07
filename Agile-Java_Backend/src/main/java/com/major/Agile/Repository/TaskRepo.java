package com.major.Agile.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.major.Agile.Entity.Task;
import com.major.Agile.Entity.User;

public interface TaskRepo extends JpaRepository<Task, Long> {
	List<Task> findByAssignedTo_Name(String name);
	
	List<Task> findByAssignedTo(User user);

	List<Task> findByProject_Manager(User user);
	
	Task findByTitle(String title);
	
	Optional<Task> findByTitleAndProject_Title(String title,String projectTitle);



}


