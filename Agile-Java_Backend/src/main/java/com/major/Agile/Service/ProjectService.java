package com.major.Agile.Service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.major.Agile.Dto.ProjectDto.AddDevelopersRequestDTO;
import com.major.Agile.Dto.ProjectDto.ProjectRequestDTO;
import com.major.Agile.Dto.ProjectDto.ProjectResponseDTO;
import com.major.Agile.Entity.Project;
import com.major.Agile.Entity.User;
import com.major.Agile.Entity.Enum.RoleType;
import com.major.Agile.Repository.ProjectRepo;
import com.major.Agile.Repository.UserRepo;
import com.major.Agile.Utils.CurrUserUtil;

@Service
public class ProjectService {
	
	private final ProjectRepo projectRepo;
	private final UserRepo uRepo; 
	private final CurrUserUtil cUser;
	public ProjectService(ProjectRepo projectRepo , UserRepo uRepo, CurrUserUtil cUser) {
		this.projectRepo = projectRepo;
		this.uRepo = uRepo;
		this.cUser = cUser;
	}
	
	public Project createProject(ProjectRequestDTO requestDTO) {
		
		
		if (requestDTO == null) {
			throw new IllegalArgumentException("ProjectRequestDTO cannot be null");
		}
		if (requestDTO.getTitle() == null || requestDTO.getTitle().isEmpty()) {
			throw new IllegalArgumentException("Project title cannot be null or empty");
		}
		if (requestDTO.getManagerId() == null) {
			throw new IllegalArgumentException("Project manager ID cannot be null");
		}
//		if (requestDTO.getDeveloperIds() == null || requestDTO.getDeveloperIds().isEmpty()) {
//			throw new IllegalArgumentException("Project must have at least one developer");
//		}
		
		User manager = uRepo.findById(requestDTO.getManagerId())
				.orElseThrow(() -> new IllegalArgumentException("Manager with ID " + requestDTO.getManagerId() + " not found"));
		if (manager.getRole() != RoleType.PROJECT_MANAGER) {
		    throw new IllegalArgumentException("Assigned user is not a Project Manager");
		}

		
		List<User> devloper = uRepo.findAllById(requestDTO.getDeveloperIds());
		
//		if (devloper.isEmpty()) {
//			throw new IllegalArgumentException("No developers found with the provided IDs");
//		}
		Project existingProject = projectRepo.findByTitle(requestDTO.getTitle());
		if (existingProject != null) {
			throw new IllegalArgumentException("Project with title '" + requestDTO.getTitle() + "' already exists");
		}
		
		Project project = new Project();
		
		
		project.setTitle(requestDTO.getTitle());
		project.setDescription(requestDTO.getDescription());
		project.setManager(manager);
		project.setDevelopers(devloper);
		
		project = projectRepo.save(project);
		
		return project; 
		
		
	}
	
	
	public ProjectResponseDTO getProjectById(Long id) {
		if (id == null) {
			throw new IllegalArgumentException("Project ID cannot be null");
		}
		
		Project project = projectRepo.findById(id)
				.orElseThrow(() -> new IllegalArgumentException("Project with ID " + id + " not found"));
		
		String currentUser = cUser.getCurrUser();
		User user = uRepo.findByName(currentUser)
				.orElseThrow(() -> new IllegalArgumentException("Current user not found"));
		
		
		boolean isManager = project.getManager().getName().equals(currentUser);
	    boolean isDeveloper = project.getDevelopers().stream()
	        .anyMatch(dev -> dev.getName().equals(currentUser));
	    boolean isAdmin = user.getRole() == RoleType.ADMIN;
	    
	    if (!(isManager || isDeveloper || isAdmin)) {
	        throw new IllegalArgumentException("You are not authorized to view this project");
	    }
		
		
		
		
		return new ProjectResponseDTO(project);
		
	}	
	
	
	public List<ProjectResponseDTO> getAllProjects() {
		List<Project> projects = projectRepo.findAll();
		if (projects.isEmpty()) {
			throw new ResponseStatusException( HttpStatus.NOT_FOUND,"No projects found");
		}
		String currentUser = cUser.getCurrUser();
		User user = uRepo.findByName(currentUser)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Current user not found"));
		
		if (user.getRole() == RoleType.ADMIN) {
	        return projects.stream()
	            .map(ProjectResponseDTO::new)
	            .toList();
	    }
	
		
		List<Project> accessibleProjects = projects.stream()
		        .filter(project ->
		            project.getManager().getName().equals(currentUser) ||
		            project.getDevelopers().stream().anyMatch(dev -> dev.getName().equals(currentUser))
		        )
		        .toList();
		

	
		return accessibleProjects.stream()
				.map(ProjectResponseDTO::new)
				.toList();
		
	}
	
	public ProjectResponseDTO updateProject(Long id, ProjectRequestDTO requestDTO) {
		if (id == null || requestDTO == null) {
			throw new IllegalArgumentException("ProjectRequestDTO cannot be null");
		}
		

		Project existingProject = projectRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project with ID " + id + " not found"));
		
		String currentUser = cUser.getCurrUser();
		
		User user = uRepo.findByName(currentUser)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Current user not found"));
		
		if(user.getRole() != RoleType.ADMIN) {
			throw new IllegalArgumentException("You are not authorized to update this project");
		}
		User manager = uRepo.findById(requestDTO.getManagerId())
				.orElseThrow(() -> new IllegalArgumentException("Manager with ID " + requestDTO.getManagerId() + " not found"));
		
//		List<User> devloper = uRepo.findAllById(requestDTO.getDeveloperIds());
//		if (devloper.isEmpty()) {
//			throw new IllegalArgumentException("No developers found with the provided IDs");
//		}

		if (requestDTO.getTitle() != null && !requestDTO.getTitle().isEmpty()) {
			existingProject.setTitle(requestDTO.getTitle());

			
		}
		if (requestDTO.getDescription() != null && !requestDTO.getDescription().isEmpty()) {
			existingProject.setDescription(requestDTO.getDescription());
		}
		existingProject.setManager(manager);
//		existingProject.setDevelopers(devloper);
		
		Project project = projectRepo.save(existingProject);
		
		return new ProjectResponseDTO(project);
		
		
	}
	
	
	public void addDeveloperToProject(Long projectId, AddDevelopersRequestDTO dto) {
		if (projectId == null || dto.getDeveloperIds() == null ||  dto.getDeveloperIds().isEmpty()) {
			throw new IllegalArgumentException("Project ID and Developer ID cannot be null");
		}
		
		Project project = projectRepo.findById(projectId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project with ID " + projectId + " not found"));
		
		
		String currentUser = cUser.getCurrUser();
	if (!project.getManager().getName().equals(currentUser)) {
		throw new IllegalArgumentException("You are not authorized to add developers to this project");
	}
	
	for (Long developerId : dto.getDeveloperIds()) {
	        User developer = uRepo.findById(developerId)
	                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Developer with ID " + developerId + " not found"));

	        if (developer.getRole() != RoleType.DEVELOPER) {
	            throw new IllegalArgumentException("User with ID " + developerId + " is not a developer");
	        }
	        
	        if (!developer.getProjects().contains(project)) {
	            developer.getProjects().add(project); // Bidirectional sync
	        }
	        

	        if (!project.getDevelopers().contains(developer)) {
	        	project.getDevelopers().add(developer);
	        }
	        else {
	            throw new IllegalArgumentException("Developer with ID " + developerId + " is already assigned to this project");
	        }
	        
		    
		
		
		System.out.println("Added developer: " + developer.getName() + " to project: " + project.getTitle());

		
		}
		
		projectRepo.save(project);
		
		
	}
	
	
	
	
	public void deleteProject(Long id) {
		if (id == null) {
			throw new IllegalArgumentException("Project ID cannot be null");
		}
		Project existingProject = projectRepo.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Project with ID " + id + " not found"));
		
		String currentUser = cUser.getCurrUser();
		User user = uRepo.findByName(currentUser)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Current user not found"));
		
		if (user.getRole() == RoleType.ADMIN) {
			projectRepo.deleteById(id);
		}
		else {
			throw new IllegalArgumentException("You are not authorized to delete this project");
		}
		
		
	}
		
		
		
		
}
