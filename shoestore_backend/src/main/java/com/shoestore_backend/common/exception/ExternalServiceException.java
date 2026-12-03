package com.shoestore_backend.common.exception;

public class ExternalServiceException extends RuntimeException {

    private final String errorCode;

    public ExternalServiceException(String message, String errorCode, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }

    public String getErrorCode() {
        return errorCode;
    }
}