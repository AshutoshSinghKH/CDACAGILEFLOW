package com.major.Agile.Dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CommonDto<T> {
	@NotBlank(message = "Message cannot be blank")
	private String message;
	private T data ;
	private boolean success;
	
	 public CommonDto(String message, T data, boolean success) {
	        this.message = message;
	        this.data = data;
	        this.success = success;
	    }
}
