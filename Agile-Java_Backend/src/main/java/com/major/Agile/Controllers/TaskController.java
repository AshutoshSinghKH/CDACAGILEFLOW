package com.major.Agile.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.major.Agile.Dto.CommonDto;
import com.major.Agile.Dto.TaskDto.TaskRequestDTO;
import com.major.Agile.Dto.TaskDto.TaskResponseDTO;
import com.major.Agile.Service.TaskService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/tasks")
public class TaskController {
	private final TaskService taskService;
	
	
	public TaskController(TaskService taskService) {
		this.taskService = taskService;
	}
	
//	@PreAuthorize("hasRole('PROJECT_MANAGER')")
	@PostMapping("/create-task")
	public ResponseEntity<CommonDto<TaskResponseDTO>> createTask(@Valid @RequestBody TaskRequestDTO taskRequest) {
		try {
			TaskResponseDTO createdTask = taskService.createTask(taskRequest);
			return ResponseEntity.created(null)
					.body(new CommonDto<>("Task created successfully!", createdTask, true));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest()
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
		
		
	}
//	@PreAuthorize("hasRole('PROJECT_MANAGER')")
	@PutMapping("/change-status/{taskId}")
	public ResponseEntity<CommonDto<TaskResponseDTO>> ChangeStatus(@PathVariable Long taskId,@Valid @RequestBody TaskRequestDTO taskRequest) {
		try {
			TaskResponseDTO updatedTask = taskService.MarkASComplete(taskId, taskRequest);
			return ResponseEntity.ok(new CommonDto<>("Task updated successfully!", updatedTask, true));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest()
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
	}
	
	@PreAuthorize("hasRole('PROJECT_MANAGER') or hasRole('DEVELOPER')")
	@GetMapping("/getAll-tasks")
	public ResponseEntity<CommonDto<List<TaskResponseDTO>>> getAllTasks() {
		try {
			List<TaskResponseDTO>allTasks = taskService.getALLTasks();
			return ResponseEntity.ok(new CommonDto<>("Tasks fetched successfully!", allTasks, true));
		} catch (RuntimeException e) {
			return ResponseEntity.status(404)
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
	}
	
	@PutMapping("/update-task/{taskId}")
	public ResponseEntity<CommonDto<TaskResponseDTO>> updateTask(@PathVariable Long taskId, @Valid @RequestBody TaskRequestDTO taskRequest) {
		try {
			TaskResponseDTO updatedTask = taskService.updateTask(taskId, taskRequest);
			return ResponseEntity.ok(new CommonDto<>("Task updated successfully!", updatedTask, true));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest()
					.body(new CommonDto<>(e.getMessage(), null, false));
		} catch (Exception e) {
			return ResponseEntity.status(500)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
		}
	}
	
	
}
