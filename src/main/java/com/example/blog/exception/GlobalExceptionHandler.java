package com.example.blog.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.MethodArgumentNotValidException;
import java.util.stream.Collectors;

@RestControllerAdvice //全Controllerの例外を、ここで受け止める
public class GlobalExceptionHandler {  //例外を受け止める

	@ExceptionHandler(ResourceNotFoundException.class) //その種類の例外が投げられたら、このメソッドを実行する ステータス404
	public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException e) {
		return build(HttpStatus.NOT_FOUND, e.getMessage());
	}

	@ExceptionHandler(DuplicateResourceException.class) //ステータス409
	public ResponseEntity<ErrorResponse> handleDuplicate(DuplicateResourceException e) {
		return build(HttpStatus.CONFLICT, e.getMessage());
	}

	@ExceptionHandler(InvalidCredentialsException.class)  //ステータス401
	public ResponseEntity<ErrorResponse> handleInvalidCredentials(InvalidCredentialsException e) {
		return build(HttpStatus.UNAUTHORIZED, e.getMessage());
	}

	@ExceptionHandler(AccessDeniedException.class)  //ステータス403
	public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException e) {
		return build(HttpStatus.FORBIDDEN, e.getMessage());
	}
	
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException e) {
		String message = e.getBindingResult().getFieldErrors().stream()  //getFieldErrors()は違反した項目の一覧です
				.map(err -> err.getField() + ": " + err.getDefaultMessage())
				.collect(Collectors.joining(", "));
		return build(HttpStatus.BAD_REQUEST, message);
	}

	private ResponseEntity<ErrorResponse> build(HttpStatus status, String message) {  //ステータスコードの本文を、自分で指定して返す入れ物
		return ResponseEntity.status(status)
				.body(new ErrorResponse(status.value(), status.getReasonPhrase(), message));
	}
}