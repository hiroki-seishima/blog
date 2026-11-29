package com.example.blog.exception;

public class DuplicateResourceException extends RuntimeException { //すでに同じものが存在する（ユーザー名の重複）
	public DuplicateResourceException(String message) {
		super(message);
	}
}