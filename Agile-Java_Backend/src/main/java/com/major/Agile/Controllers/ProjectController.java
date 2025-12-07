package com.major.Agile.Controllers;


import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;



import com.major.Agile.Dto.CommonDto;
import com.major.Agile.Dto.ProjectDto.ProjectRequestDTO;
import com.major.Agile.Dto.ProjectDto.ProjectResponseDTO;
import com.major.Agile.Entity.Project;
import com.major.Agile.Service.ProjectService;
import com.major.Agile.Dto.ProjectDto.AddDevelopersRequestDTO;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/project")

public class ProjectController {
		
	private final ProjectService projectService;
	
	public ProjectController(ProjectService projectService) {
		this.projectService = projectService;
	}
	
	 @PreAuthorize("hasRole('ADMIN')")
	 @PostMapping("/create-project")
	 public ResponseEntity<CommonDto<ProjectResponseDTO>> 
	 		createProject(@Valid @RequestBody ProjectRequestDTO projectRequest) {
		 
		 try {
	     Project createdProject = projectService.createProject(projectRequest);
	     
	     return ResponseEntity.created(null)
	             .body(new CommonDto<>("Project created successfully!", 
	                                  new ProjectResponseDTO(createdProject), 
	                                  true));
		 } catch (IllegalArgumentException e) {
			 return ResponseEntity.badRequest()
					 .body(new CommonDto<>(e.getMessage(), null, false));
		 } catch (Exception e) {
			 return ResponseEntity.status(500)
					 .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		 }
	 }
	 
	 @PutMapping("/update-project/{projectId}")
//	 @PreAuthorize("hasRole('ADMIN')")
	 public ResponseEntity<CommonDto<ProjectResponseDTO>> updateProject(
			@Valid @RequestBody ProjectRequestDTO projectRequest , @PathVariable Long projectId) {
		 
		 try {
			 ProjectResponseDTO updatedProject = projectService.updateProject(projectId ,projectRequest);
			 
			 return ResponseEntity.ok()
					 .body(new CommonDto<>("Project updated successfully!", updatedProject
							  , true));
		 } catch (IllegalArgumentException e) {
			 return ResponseEntity.badRequest()
					 .body(new CommonDto<>(e.getMessage(), null, false));
		 } catch (Exception e) {
			 return ResponseEntity.status(500)
					 .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		 }
	 }
	 
	 @PreAuthorize("hasAnyRole('PROJECT_MANAGER', 'DEVELOPER', 'ADMIN')")
	 @GetMapping("/get-project/{projectId}")
	 public ResponseEntity<CommonDto<ProjectResponseDTO>> 
	 	getProjectById(@PathVariable Long projectId) {
		 
		 try {
			 ProjectResponseDTO project = projectService.getProjectById(projectId);
			 
			 if (project == null) {
				 return ResponseEntity.notFound()
						 .build();
			 }
			 
			 return ResponseEntity.ok()
					 .body(new CommonDto<>("Project fetched successfully!", project, true));
		 } catch (Exception e) {
			 return ResponseEntity.status(500)
					 .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		 }
	 }
	 
	 @PreAuthorize("hasAnyRole('PROJECT_MANAGER', 'DEVELOPER', 'ADMIN')")
	 @GetMapping("/get-all-projects")
	 public ResponseEntity<CommonDto<List<ProjectResponseDTO>>> getAllProjects() {
		 try {
			 List<ProjectResponseDTO> projectResponse = projectService.getAllProjects();
			 
			 return ResponseEntity.ok()
					 .body(new CommonDto<>("Projects fetched successfully!", 
							 projectResponse , true));
		 } catch (Exception e) {
			 return ResponseEntity.status(500)
					 .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		 }
	 }
	 
	 
	 @PutMapping("/add-dev/{projectId}")
	 public ResponseEntity<CommonDto<String>> addDev(
			@PathVariable Long projectId, @Valid @RequestBody AddDevelopersRequestDTO dto) {
		 try {
			 projectService.addDeveloperToProject(projectId, dto);
			 
			 return ResponseEntity.ok()
					 .body(new CommonDto<>("Developer added to project successfully!", null, true));
		 } catch (IllegalArgumentException e) {
			 return ResponseEntity.badRequest()
					 .body(new CommonDto<>(e.getMessage(), null, false));
		 } catch (Exception e) {
			 return ResponseEntity.status(500)
					 .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		 }
	 }
	 
	 
	 
	
	 @DeleteMapping("/delete-project/{projectId}")
	 public ResponseEntity<CommonDto<String>> deleteProject(@PathVariable Long projectId) {
		 try {
			 projectService.deleteProject(projectId);
			 
			 return ResponseEntity.ok()
					 .body(new CommonDto<>("Project deleted successfully!", null, true));
		 } catch (IllegalArgumentException e) {
			 return ResponseEntity.badRequest()
					 .body(new CommonDto<>(e.getMessage(), null, false));
		 } catch (Exception e) {
			 return ResponseEntity.status(500)
					 .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		 }
	 }

	
}
