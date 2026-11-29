package com.example.blog.exception;

public class ResourceNotFoundException extends RuntimeException { //探しているもの（記事）が存在しない
	public ResourceNotFoundException(String message) { //作るときに、メッセージを受けとるコンストラクタ
		super(message);  //受け取ったメッセージを、親のRuntimeExceptionに渡す。あとでe.getMessage()で取り出せる
	}
}