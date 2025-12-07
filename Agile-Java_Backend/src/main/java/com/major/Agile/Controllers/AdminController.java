package com.major.Agile.Controllers;


import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.major.Agile.Dto.CommonDto;
import com.major.Agile.Dto.userDto.UserResponseDto;
import com.major.Agile.Entity.User;
import com.major.Agile.Service.AdminService;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')") 
public class AdminController {

    
    private final AdminService adminService;
    
    public AdminController(AdminService adminService) {
		this.adminService = adminService;
	}

    @GetMapping("/users")
    public ResponseEntity<CommonDto<List<UserResponseDto>>> getAllUsers() {
        List<User> users = adminService.getAllProjectManagers();
        
        
        List<UserResponseDto> result = new ArrayList<>();
        
        for(User user : users) {
        	result.add(new UserResponseDto(user));
        }
        
        return ResponseEntity.ok(new CommonDto<>("Users fetched successfully"  ,result, true ));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<CommonDto<String>> deleteUser(@PathVariable long id) {
        try {
            adminService.RemoveManager(id);
            return ResponseEntity.ok(new CommonDto<>("User deleted successfully!" , null, true));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new CommonDto<>( "User not found: " + e.getMessage() , null, false));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new CommonDto<>("Something went wrong: " + e.getMessage() , null, false ));
        }
    }
    @GetMapping("/getUser/{id}")
    public ResponseEntity<CommonDto<UserResponseDto>> getUserById(@PathVariable long id) {
		try {
			User user = adminService.getUserById(id);
//			if(user == null) {
//				return ResponseEntity.status(HttpStatus.NOT_FOUND)
//						.body(new CommonDto<>( "User not found: " , null, false));
//			}
			return ResponseEntity.ok(new CommonDto<>("User fetched successfully", new UserResponseDto(user), true));
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
					.body(new CommonDto<>( "User not found: " + e.getMessage() , null, false));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(new CommonDto<>("Something went wrong: " + e.getMessage() , null, false ));
		}
	}
}

