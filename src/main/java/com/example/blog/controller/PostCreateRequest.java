package com.example.blog.controller;

//リクエストの受け皿

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class PostCreateRequest {
	@NotBlank(message = "タイトルは必須です")
	@Size(max = 255,message = "タイトルは255文字以内にしてください")
	private String title;
	
	@NotBlank(message = "本文は必須です")
	private String content;
	

	public String getTitle() {
		return title;
	}
	public void setTitle(String title) {
		this.title = title;
	}
	
	public String getContent() {
		return content;
	}
	public void setContent(String content) {
		this.content = content;
	}

}
