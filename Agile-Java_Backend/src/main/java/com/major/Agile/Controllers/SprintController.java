package com.major.Agile.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.major.Agile.Dto.CommonDto;
import com.major.Agile.Dto.SprintDto.SprintRequestDTO;
import com.major.Agile.Dto.SprintDto.SprintResponseDTO;

import com.major.Agile.Service.SprintService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/sprints") 
public class SprintController {
	private final SprintService sprintService;
	
	
	public SprintController(SprintService sprintService) {
		this.sprintService = sprintService;
		
	}
	
	
	
	@PostMapping("/create-sprint")
	public ResponseEntity<CommonDto<SprintResponseDTO>> createSprint(@Valid @RequestBody SprintRequestDTO sprintRequestDTO) {
		try {
			SprintResponseDTO createdSprint = sprintService.createSprint(sprintRequestDTO);
			return ResponseEntity.created(null)
					.body(new CommonDto<>("Sprint created successfully!", createdSprint, true));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest()
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
	}
	
	
	
	
	@PutMapping("/update-sprint/{sprintId}")
	public ResponseEntity<CommonDto<SprintResponseDTO>> updateSprint(@PathVariable Long sprintId,@Valid @RequestBody SprintRequestDTO sprintRequestDTO) {
		try {
			SprintResponseDTO updatedSprint = sprintService.updateSprint(sprintId, sprintRequestDTO);
			return ResponseEntity.ok(new CommonDto<>("Sprint updated successfully!", updatedSprint, true));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest()
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
	}
	
	
	
	@GetMapping("/get-sprint/{sprintId}")
	public ResponseEntity<CommonDto<SprintResponseDTO>> getSprintById( @PathVariable Long sprintId) {
		try {
			SprintResponseDTO sprint = sprintService.getSprintById(sprintId);
			return ResponseEntity.ok(new CommonDto<>("Sprint fetched successfully!", sprint, true));
		} catch (RuntimeException e) {
			return ResponseEntity.status(404)
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
	}
	
	
	
	@PutMapping("/change-status/{sprintId}")
	public ResponseEntity<CommonDto<String>> ChanageStatus( @PathVariable Long sprintId,@Valid @RequestBody SprintRequestDTO status) {
		try {
			sprintService.StatusUpdate(sprintId, status);
			return ResponseEntity.ok(new CommonDto<>("Sprint status updated successfully!", null, true));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest()
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
	}
	
	
	
	@GetMapping("/get-all-sprints/{projectId}")
	public ResponseEntity<CommonDto<List<SprintResponseDTO>>> getAllSprintsByProjectId( @PathVariable Long projectId) {
		try {
			List<SprintResponseDTO> sprints = sprintService.getAllSprintsByProjectId(projectId);
			return ResponseEntity.ok(new CommonDto<>("Sprints fetched successfully!", sprints, true));
		} catch (RuntimeException e) {
			return ResponseEntity.status(404)
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
	}
}
