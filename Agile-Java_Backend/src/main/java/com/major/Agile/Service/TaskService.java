package com.major.Agile.Service;

import java.util.List;
import java.util.Optional;


import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.major.Agile.Dto.TaskDto.TaskRequestDTO;
import com.major.Agile.Dto.TaskDto.TaskResponseDTO;
import com.major.Agile.Entity.Project;
import com.major.Agile.Entity.Task;
import com.major.Agile.Entity.User;
import com.major.Agile.Entity.Enum.RoleType;
import com.major.Agile.Repository.ProjectRepo;
import com.major.Agile.Repository.TaskRepo;
import com.major.Agile.Repository.UserRepo;
import com.major.Agile.Utils.CurrUserUtil;

@Service
public class TaskService {
	private final TaskRepo taskRepo;
	private final UserRepo uRepo;
	private final ProjectRepo projectRepo;
	private final CurrUserUtil cUser;
	
	public TaskService(TaskRepo taskRepo , UserRepo uRepo, ProjectRepo projectRepo, CurrUserUtil cUser) {
		this.taskRepo = taskRepo;
		this.uRepo = uRepo;
		this.projectRepo = projectRepo;
		this.cUser = cUser;
	}
	
	public TaskResponseDTO createTask(TaskRequestDTO taskRequestDTO) {
		
		
		 if (taskRequestDTO.getAssignedToId() == null) {
			 throw new IllegalArgumentException("Assigned user ID cannot be null");
		 }
		 if (taskRequestDTO.getProjectId() == null) {
			 throw new IllegalArgumentException("Project ID cannot be null");
		 }
		 Project project = projectRepo.findById(taskRequestDTO.getProjectId())
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
							"Project with ID " + taskRequestDTO.getProjectId() + " not found"));
		 
		 Optional<Task> existingTask = taskRepo.findByTitleAndProject_Title(taskRequestDTO.getTitle(), project.getTitle());

		 
		 if (existingTask.isPresent()) {
		        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A task with this title already exists in this project");
		    }
		 
		 
		 String currentUser = cUser.getCurrUser();
		 User user = uRepo.findByName(currentUser)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Current user not found"));
		 
		 if (user.getRole() == null || (user.getRole() != RoleType.PROJECT_MANAGER)) {
			 throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only Project Managers can create tasks");
		 }
		 
		 
		 User assignedUser = uRepo.findById(taskRequestDTO.getAssignedToId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"User with ID " + taskRequestDTO.getAssignedToId() + " not found"));
		 
		 if (assignedUser.getRole() != null && !(assignedUser.getRole().name().equals("DEVELOPER")) ) {
			 throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Assigned user is not a Developer");
		 }
		 
		 if (!project.getDevelopers().contains(assignedUser)) {
		        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
		                "Assigned developer is not part of this project");
		    }
		 
				 
		 Task task = Task.builder()
	                .title(taskRequestDTO.getTitle())
	                .description(taskRequestDTO.getDescription())
	                .status(taskRequestDTO.getStatus())
	                .assignedTo(assignedUser)  
	                .project(project)         
	                .build();
		 
		 Task savedTask = taskRepo.save(task);

	     return new TaskResponseDTO(savedTask);
		
		 
		
		
		
	}
	
	public List<TaskResponseDTO> getALLTasks() {
	    String curr_user = cUser.getCurrUser();

	    User user = uRepo.findByName(curr_user)
	        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

	    List<Task> tasks;

	    switch (user.getRole()) {
	        case DEVELOPER:
	            tasks = taskRepo.findByAssignedTo(user);
	            break;

	        case PROJECT_MANAGER:
	            tasks = taskRepo.findByProject_Manager(user);
	            break;

	        case ADMIN:
	            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin cannot view tasks");

	        default:
	            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
	    }

	    return tasks.stream().map(TaskResponseDTO::new).toList();
	}
	
	
	
	public TaskResponseDTO updateTask(Long id, TaskRequestDTO taskRequestDTO) {
		Task task = taskRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Task with ID " + id + " not found"));
		
		String curr_user = cUser.getCurrUser();
		User user = uRepo.findByName(curr_user)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Current user not found"));
		
		if (user.getRole() == null || (user.getRole() != RoleType.PROJECT_MANAGER)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only Project Managers can update tasks");
		}
		
		Project taskProject= task.getProject();
	
		if (!taskProject.getManager().getId().equals(user.getId())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to update this task. It doesn't belong to your project.");
		}
		
		if (taskRequestDTO.getTitle() != null) {
			task.setTitle(taskRequestDTO.getTitle());
		}
		
		if (taskRequestDTO.getDescription() != null) {
			task.setDescription(taskRequestDTO.getDescription());
		}
		
		if (taskRequestDTO.getStatus() != null) {
			task.setStatus(taskRequestDTO.getStatus());
		}
		if (taskRequestDTO.getAssignedToId() != null) {
			User assignedDev = uRepo.findById(taskRequestDTO.getAssignedToId())
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assigned developer not found"));

			// Check if the developer belongs to the same project
			if (!taskProject.getDevelopers().contains(assignedDev)) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Developer must be part of the same project");
			}
			task.setAssignedTo(assignedDev);
		}
		
		Task updatedTask = taskRepo.save(task);
		
		return new TaskResponseDTO(updatedTask);
		
	}


	
	

	
	public TaskResponseDTO MarkASComplete(Long id, TaskRequestDTO taskRequestDTO) {
		Task task = taskRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Task with ID " + id + " not found"));
		
		
		if (taskRequestDTO.getStatus() != null) {
			task.setStatus(taskRequestDTO.getStatus());
		}
		
		String curr_user = cUser.getCurrUser();
		User user = uRepo.findByName(curr_user)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Current user not found"));
		if (user.getRole() == null || (user.getRole() != RoleType.DEVELOPER)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,"here Only Developers can update tasks Status");
		}
		
		
		
		if(!task.getAssignedTo().getName().equals(curr_user) ) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You are not authorized to update this task");
		}
		Task updatedTask = taskRepo.save(task);
		return new TaskResponseDTO(updatedTask);
	}
}
