package com.example.blog.exception;

public class InvalidCredentialsException extends RuntimeException { //ログインの情報が違う
	public InvalidCredentialsException(String message) {
		super(message);
	}
}