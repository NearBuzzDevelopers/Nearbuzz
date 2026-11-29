package com.studentseva.media;

/**
 * Thrown when reading or writing binary media to object storage fails.
 */
public class MediaStorageException extends RuntimeException {

    public MediaStorageException(String message, Throwable cause) {
        super(message, cause);
    }
}
