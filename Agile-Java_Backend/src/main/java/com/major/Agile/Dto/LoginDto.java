package com.major.Agile.Dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data

public class LoginDto {
	
	
	@NotBlank
	private String name;
	
	@Email
	private String email; // Optional, can be used for email-based login
	@NotBlank
    private String password; 
}