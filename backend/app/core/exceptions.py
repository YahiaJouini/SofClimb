from fastapi import HTTPException, status


class UserNotFoundException(HTTPException):
    def __init__(self, detail="User not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class InvalidCredentialsException(HTTPException):
    def __init__(self, detail="Incorrect email or password."):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail)


class EmailAlreadyRegisteredException(HTTPException):
    def __init__(self, detail="Email already registered"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


class InvalidTokenException(HTTPException):
    def __init__(self, detail="Invalid token"):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail)


class MissingTokenException(HTTPException):
    def __init__(self, detail="Missing Authorization header"):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail)


class InsufficientPermissionsException(HTTPException):
    def __init__(self, detail="Insufficient permissions"):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail=detail)


class InvalidFileType(HTTPException):
    def __init__(self, detail="Invalid file type"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


class FileTooLargeException(HTTPException):
    def __init__(self, detail="File too large"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


class CollaboratorNotFoundException(HTTPException):
    def __init__(self, detail="Collaborator profile not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class SkillNotFoundException(HTTPException):
    def __init__(self, detail="Skill not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class SkillAlreadyAssignedException(HTTPException):
    def __init__(self, detail="Skill already assigned"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


class ResourceNotFoundException(HTTPException):
    def __init__(self, detail="Resource not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class TrainingCatalogNotFoundException(HTTPException):
    def __init__(self, detail="Training catalog item not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class EnrollmentNotFoundException(HTTPException):
    def __init__(self, detail="Enrollment not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class AlreadyEnrolledException(HTTPException):
    def __init__(self, detail="Already enrolled in this training"):
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail=detail)


class InvalidEnrollmentStateException(HTTPException):
    def __init__(self, detail="Invalid enrollment state transition"):
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


