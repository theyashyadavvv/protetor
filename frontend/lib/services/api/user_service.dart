import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:protector/models/user_model.dart';

class UserService {
  // Backend API base URL - using Android emulator special IP to reach host
  static const String _baseUrl = 'http://10.0.2.2:3000/api/v1';

  // Send OTP to phone number
  Future<bool> sendOtp(String phoneNumber) async {
    try {
      // Remove country code if present and get only 10 digits
      String cleanPhoneNumber = phoneNumber.replaceAll('+91', '').replaceAll(' ', '');

      final response = await http.post(
        Uri.parse('$_baseUrl/send-otp'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'phoneNumber': cleanPhoneNumber,
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['success'] == true;
      } else {
        debugPrint('Send OTP failed: ${response.statusCode} - ${response.body}');
        return false;
      }
    } catch (e) {
      debugPrint('Error sending OTP: $e');
      return false;
    }
  }

  // Verify OTP and login
  Future<Map<String, dynamic>> verifyOtp(String phoneNumber, String otp) async {
    try {
      // Remove country code if present and get only 10 digits
      String cleanPhoneNumber = phoneNumber.replaceAll('+91', '').replaceAll(' ', '');

      final response = await http.post(
        Uri.parse('$_baseUrl/verify-otp'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'phoneNumber': cleanPhoneNumber,
          'otp': otp,
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          // Create user object from backend response
          final userData = data['data'];
          final user = User(
            id: userData['userId'],
            name: userData['phoneNumber'], // Use phone number as name for now
            phoneNumber: '+91${userData['phoneNumber']}',
            email: null,
          );

          return {
            'success': true,
            'message': data['message'],
            'token': 'token_${userData['userId']}', // Simple token for now
            'user': user.toJson(),
          };
        } else {
          return {
            'success': false,
            'message': data['message'] ?? 'Verification failed',
          };
        }
      } else {
        final errorData = jsonDecode(response.body);
        return {
          'success': false,
          'message': errorData['message'] ?? 'Verification failed',
        };
      }
    } catch (e) {
      debugPrint('Error verifying OTP: $e');
      return {
        'success': false,
        'message': 'An error occurred during verification',
      };
    }
  }

  // Admin login
  Future<Map<String, dynamic>> adminLogin(String username, String password) async {
    try {
      // Removed simulation delay
      
      // In a real app, this would verify admin credentials with the backend
      // For now, we'll use a hardcoded admin/admin123 credential
      if (username == 'admin' && password == 'admin123') {
        // Generate a fake JWT token
        const String fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbiIsIm5hbWUiOiJBZG1pbiBVc2VyIiwiaWF0IjoxNTE2MjM5MDIyLCJpc0FkbWluIjp0cnVlfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
        
        // Create a mock admin user
        final user = User(
          id: 'admin123',
          name: 'Admin User',
          phoneNumber: '+911234567890',
          isAdmin: true,
        );
        
        return {
          'success': true,
          'token': fakeToken,
          'user': user.toJson(),
        };
      } else {
        return {
          'success': false,
          'message': 'Invalid credentials',
        };
      }
    } catch (e) {
      debugPrint('Error in admin login: $e');
      return {
        'success': false,
        'message': 'An error occurred',
      };
    }
  }

  // Get user profile
  Future<User?> getUserProfile(String token) async {
    try {
      // In a real app, this would fetch the user profile from the backend
      // For now, we'll return a mock user
      return User(
        id: '123456',
        name: 'John Doe',
        phoneNumber: '+911234567890',
        email: 'john.doe@example.com',
      );
    } catch (e) {
      debugPrint('Error getting user profile: $e');
      return null;
    }
  }

  // Update user profile
  Future<bool> updateUserProfile(String token, User user) async {
    try {
      // In a real app, this would update the user profile in the backend
      // For now, we'll just return success
      return true;
    } catch (e) {
      debugPrint('Error updating user profile: $e');
      return false;
    }
  }

  // Logout (in a real app, this might invalidate the token on the server)
  Future<bool> logout(String token) async {
    try {
      // In a real app, this would invalidate the token on the server
      // For now, we'll just return success
      return true;
    } catch (e) {
      debugPrint('Error logging out: $e');
      return false;
    }
  }
}