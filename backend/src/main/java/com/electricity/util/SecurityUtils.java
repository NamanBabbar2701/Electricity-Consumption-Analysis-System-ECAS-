package com.electricity.util;

import com.electricity.model.Role;
import com.electricity.security.AppUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static AppUserDetails currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof AppUserDetails details)) {
            throw new IllegalStateException("User is not authenticated");
        }
        return details;
    }

    public static boolean isAdmin() {
        return currentUser().getRole() == Role.ADMIN;
    }
}
