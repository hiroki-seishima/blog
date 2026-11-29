package com.example.blog.controller;

//リクエストの受け皿

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class PostUpdateRequest {

	@NotBlank(message = "タイトルは必須です")  //null、空文字、スペースだけ、のどれもNG
	@Size(max = 255,message = "タイトルは255文字以内にしてください") //255文字まで。titleのDB列がvarchar(255)なので、それに合わせている
	private String title;
	
	@NotBlank(message = "本文は必須です")
	private String content;
	
	public String getTitle() {
		return title;
	}
	
	public void setTitle(String title) {
		this.title =title;
	}
	
	public String getContent() {
		return content;
	}
	
	public void setContent(String content) {
		this.content = content;
	}
	
}
