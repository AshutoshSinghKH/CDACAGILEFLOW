package com.major.Agile.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.major.Agile.Dto.CommonDto;
import com.major.Agile.Dto.LoginDto;
import com.major.Agile.Dto.RegisterDto;
import com.major.Agile.Dto.userDto.UserResponseDto;
import com.major.Agile.Entity.User;
import com.major.Agile.Service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<CommonDto<User>> registerUser(@Valid @RequestBody RegisterDto registerDto) {
        try {
            User createdUser = userService.createUser(registerDto);
            return ResponseEntity.ok(new CommonDto<>("User registered successfully!", createdUser, true));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new CommonDto<>(e.getMessage(), null, false));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
        }
    }
    
    
    

    @PostMapping("/login")
    public ResponseEntity<CommonDto<String>> loginUser(@Valid @RequestBody LoginDto loginDto) {
        try {
            String token = userService.loginUser(loginDto);
            return ResponseEntity.ok(new CommonDto<>("Login successful!", token, true));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new CommonDto<>(e.getMessage(), null, false));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
        }
    }
    
    @GetMapping("/get-developers")
    public ResponseEntity<CommonDto<List<UserResponseDto>>> getAllDevelopersForPM() {
        try {
            List<UserResponseDto> developers = userService.getAllDevelopersForPM();
            return ResponseEntity.ok(
                    new CommonDto<>("Developers fetched successfully!", developers, true)
            );
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new CommonDto<>(e.getMessage(), null, false));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
        }
    }

    
    
    
    
//    @PutMapping("/update")
//    public ResponseEntity<CommonDto<UserResponseDto>> updateUserController(@Valid @RequestBody RegisterDto request) {
//        try {
//        	UserResponseDto user= userService.updateuser(request);
//            return ResponseEntity.ok(new CommonDto<>("update successful!",user, true));
//        } catch (RuntimeException e) {
//            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
//                    .body(new CommonDto<>(e.getMessage(), null, false));
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
//        }
//    }
    
    
    
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CommonDto<String>> DeleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            return ResponseEntity.ok(new CommonDto<>("deleted successful!",null, true));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new CommonDto<>(e.getMessage(), null, false));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
        }
    }
    
}
