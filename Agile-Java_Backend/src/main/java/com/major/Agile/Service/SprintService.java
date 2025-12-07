package com.major.Agile.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.major.Agile.Dto.SprintDto.SprintRequestDTO;
import com.major.Agile.Dto.SprintDto.SprintResponseDTO;
import com.major.Agile.Entity.Project;
import com.major.Agile.Entity.Sprint;
import com.major.Agile.Entity.User;
import com.major.Agile.Entity.Enum.RoleType;
import com.major.Agile.Repository.ProjectRepo;
import com.major.Agile.Repository.SprintRepo;
import com.major.Agile.Repository.UserRepo;
import com.major.Agile.Utils.CurrUserUtil;


@Service
public class SprintService {
	private final SprintRepo sprintRepo;
	private final ProjectRepo projectRepo;
	private final CurrUserUtil currUserUtil;
	private final UserRepo userRepo;
	
	public SprintService(SprintRepo sprintRepo , ProjectRepo projectRepo, CurrUserUtil currUserUtil, UserRepo userRepo) {
		this.sprintRepo = sprintRepo;
		this.projectRepo = projectRepo;
		this.currUserUtil = currUserUtil;
		this.userRepo = userRepo;
		
		
	}
	
	public SprintResponseDTO createSprint(SprintRequestDTO sprintRequestDTO) {
		// Convert SprintRequestDTO to Sprint entity
		
		if (sprintRequestDTO.getProjectId() == null || sprintRequestDTO.getProjectId() <= 0) {
			throw new IllegalArgumentException("Project ID cannot be null");
		}
		
		String currUser = currUserUtil.getCurrUser();
		
		Optional<Sprint> existingSprint = sprintRepo.findByTitleAndProject_Id(sprintRequestDTO.getTitle(), sprintRequestDTO.getProjectId());
		if (existingSprint.isPresent()) {
		    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sprint with this title already exists in the project");
		}
		
		if (sprintRequestDTO.getStartDate() != null && sprintRequestDTO.getEndDate() != null &&
			    sprintRequestDTO.getStartDate().isAfter(sprintRequestDTO.getEndDate())) {
			    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Start date cannot be after end date");
			}


		
		User user = userRepo.findByName(currUser)
		        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		
				
		if (user.getRole() != RoleType.PROJECT_MANAGER) {
			throw new RuntimeException("Only project managers can create sprints");
		}
		
		Project project = projectRepo.findById(sprintRequestDTO.getProjectId())
			    .orElseThrow(() -> new RuntimeException("Project not found with id: " + sprintRequestDTO.getProjectId()));

			
		if (project.getManager() == null || !project.getManager().getId().equals(user.getId())) {
			  throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to create a sprint for this project");
		}
			
		Sprint sprint = Sprint.builder()
				.title(sprintRequestDTO.getTitle())
				.startDate(sprintRequestDTO.getStartDate())
				.endDate(sprintRequestDTO.getEndDate())
				.status(sprintRequestDTO.getStatus())
				.project(project)
				.build();
		
		
		Sprint savedSprint = sprintRepo.save(sprint);
		
		SprintResponseDTO response = new SprintResponseDTO(savedSprint);
		response.setProjectId(project.getId());
		response.setProjectName(project.getTitle());
		
		return response;
		

	}
	
	
	
	
	public SprintResponseDTO getSprintById(Long id) {
	    String currUser = currUserUtil.getCurrUser();

	    User user = userRepo.findByName(currUser)
	        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Current user not found"));

	    Sprint sprint = sprintRepo.findById(id)
	        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sprint not found with id: " + id));

	    Project project = sprint.getProject();  // Assuming Sprint has a reference to Project

	    boolean isManager = project.getManager().getName().equals(currUser);
	    boolean isDeveloper = project.getDevelopers().stream()
	        .anyMatch(dev -> dev.getName().equals(currUser));

	    if (!(isManager || isDeveloper)) {
	        throw new RuntimeException("You are not authorized to view this sprint");
	    }

	    return new SprintResponseDTO(sprint);
	}
	
	
	

	
	public SprintResponseDTO updateSprint(Long id, SprintRequestDTO sprintRequestDTO) {
	    Sprint sprint = sprintRepo.findById(id)
	        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sprint not found with id: " + id));

	    String currUser = currUserUtil.getCurrUser();

	    User user = userRepo.findByName(currUser)
	        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Current user not found"));

	    if (user.getRole() != RoleType.PROJECT_MANAGER) {
	        throw new RuntimeException("Only project managers can update sprints");
	    }

	    // Check if the current user is the manager of the sprint's project
	    if (!sprint.getProject().getManager().getName().equals(currUser)) {
	        throw new RuntimeException("You can only update sprints of your own projects");
	    }

	    // Apply updates
	    if (sprintRequestDTO.getTitle() != null) {
	        sprint.setTitle(sprintRequestDTO.getTitle());
	    }
	    if (sprintRequestDTO.getStartDate() != null) {
	        sprint.setStartDate(sprintRequestDTO.getStartDate());
	    }
	    if (sprintRequestDTO.getEndDate() != null) {
	        sprint.setEndDate(sprintRequestDTO.getEndDate());
	    }
	    if (sprintRequestDTO.getStatus() != null) {
	        sprint.setStatus(sprintRequestDTO.getStatus());
	    }

	    Sprint updatedSprint = sprintRepo.save(sprint);

	    SprintResponseDTO response = new SprintResponseDTO(updatedSprint);
	    response.setProjectId(updatedSprint.getProject().getId());
	    response.setProjectName(updatedSprint.getProject().getTitle());

	    return response;
	}
	
	
	

	
	public void StatusUpdate(Long id, SprintRequestDTO sprintRequestDTO) {
		
		String currUser = currUserUtil.getCurrUser();

	    User user = userRepo.findByName(currUser)
	        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Current user not found"));

	    if ((user.getRole() != RoleType.PROJECT_MANAGER && user.getRole() != RoleType.DEVELOPER)) {
	        throw new RuntimeException("Only project managers and Dev can update sprints");
	    }
		
		Sprint sprint = sprintRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sprint not found with id: " + id));
		
		boolean isUserInProject = projectRepo.findById(sprintRequestDTO.getProjectId())
		        .map(project -> project.getDevelopers().contains(user)  || project.getManager().equals(user))
		        .orElse(false);

		    if (!isUserInProject) {
		        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not part of this project.");
		    }
		
		if (sprintRequestDTO.getStatus() != null) {
			sprint.setStatus(sprintRequestDTO.getStatus());
		}
		
		sprintRepo.save(sprint);
		
	}
	
	
	
	
	public List<SprintResponseDTO> getAllSprintsByProjectId(Long projectId) {
	    if (projectId == null || projectId <= 0) {
	        throw new IllegalArgumentException("Project ID cannot be null or negative");
	    }

	    String currUser = currUserUtil.getCurrUser();

	    User user = userRepo.findByName(currUser)
	        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Current user not found"));

	    Project project = projectRepo.findById(projectId)
	        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Project with ID " + projectId + " not found"));

	    
	    boolean isManager = user.getRole() == RoleType.PROJECT_MANAGER &&
	                        project.getManager().getName().equals(currUser);

	    boolean isDeveloper = project.getDevelopers().stream()
	        .anyMatch(dev -> dev.getName().equals(currUser));

	    if (!isManager && !isDeveloper) {
	        throw new RuntimeException("Only Project Manager and Devloper can view sprints of this project or you don't have access to this project");
	    }

	    
	    List<Sprint> sprints = sprintRepo.findByProjectId(projectId);

	    
	    List<Sprint> accessibleSprints = sprints.stream()
	        .filter(sprint -> {
	            Project sprintProject = sprint.getProject();
	            return (isManager && sprintProject.getManager().getName().equals(currUser)) ||
	                   (isDeveloper && sprintProject.getDevelopers().stream()
	                        .anyMatch(dev -> dev.getName().equals(currUser)));
	        })
	        .collect(Collectors.toList());

	    if (accessibleSprints.isEmpty()) {
	        throw new RuntimeException("No accessible sprints found for project ID: " + projectId);
	    }

	    return accessibleSprints.stream()
	        .map(SprintResponseDTO::new)
	        .collect(Collectors.toList());
	}

}
