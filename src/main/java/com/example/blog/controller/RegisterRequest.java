package com.example.blog.controller;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {  //会員登録用のクラス
	@NotBlank(message = "ユーザー名は必須です")
	@Size(min = 3, max = 50, message = "ユーザー名は3〜50文字にしてください")
	private String username;

	@NotBlank(message = "パスワードは必須です")
	@Size(min = 8, max = 72, message = "パスワードは8〜72文字にしてください")
	private String password;

	public String getUsername() { return username; }
	public void setUsername(String username) { this.username = username; }

	public String getPassword() { return password; }
	public void setPassword(String password) { this.password = password; }
}