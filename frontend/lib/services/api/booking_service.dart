import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:protector/models/booking_model.dart';

class BookingService {
  // Backend API base URL - using Android emulator special IP to reach host
  static const String _baseUrl = 'http://10.0.2.2:3000/api/v1';

  // Map frontend dress code names to backend values
  static String _mapDressCodeToBackend(String frontendDressCode) {
    switch (frontendDressCode) {
      case 'Business Casual':
        return 'business_casual';
      case 'Business Formal':
        return 'formal';
      case 'Operator':
        return 'operator';
      case 'Tactical Casual':
        return 'casual';
      default:
        return 'business_casual'; // Default fallback
    }
  }

  // Map backend dress code values to frontend names
  static String _mapDressCodeToFrontend(String backendDressCode) {
    switch (backendDressCode) {
      case 'business_casual':
        return 'Business Casual';
      case 'formal':
        return 'Business Formal';
      case 'operator':
        return 'Operator';
      case 'casual':
        return 'Tactical Casual';
      default:
        return 'Business Casual'; // Default fallback
    }
  }

  // Create a new booking
  Future<Map<String, dynamic>> createBooking(String token, Booking booking) async {
    try {
      // Extract userId from token (simple approach for now)
      String userId = token.replaceAll('token_', '');

      final response = await http.post(
        Uri.parse('$_baseUrl/create-booking'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'userId': userId,
          'numberOfProtectors': booking.protectors,
          'numberOfProtectees': booking.protectees,
          'dressCode': _mapDressCodeToBackend(booking.dressCode),
          'carCount': booking.cars,
          'pickupLocation': booking.pickupLocation,
          'pickupDate': booking.pickupDateTime.toIso8601String().split('T')[0], // YYYY-MM-DD
          'pickupTime': '${booking.pickupDateTime.hour.toString().padLeft(2, '0')}:${booking.pickupDateTime.minute.toString().padLeft(2, '0')}', // HH:MM
          'duration': booking.durationHours,
          'totalPrice': booking.price,
        }),
      );

      if (response.statusCode == 201) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return {
            'success': true,
            'booking': {
              'id': data['data']['bookingId'],
              'status': data['data']['status'],
              'totalPrice': data['data']['totalPrice'],
              'pickupDate': data['data']['pickupDate'],
              'pickupTime': data['data']['pickupTime'],
              'duration': data['data']['duration'],
            },
          };
        }
      }

      final errorData = jsonDecode(response.body);
      return {
        'success': false,
        'message': errorData['message'] ?? 'Failed to create booking',
      };
    } catch (e) {
      debugPrint('Error creating booking: $e');
      return {
        'success': false,
        'message': 'An error occurred while creating the booking',
      };
    }
  }

  // Get all bookings for a user
  Future<List<Booking>> getUserBookings(String token, String userId) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl/bookings?userId=$userId'),
        headers: {
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          final List<dynamic> bookingsData = data['data'];
          return bookingsData.map((bookingJson) {
            return Booking(
              id: bookingJson['_id'],
              userId: bookingJson['user'],
              protectees: bookingJson['numberOfProtectees'],
              protectors: bookingJson['numberOfProtectors'],
              dressCode: _mapDressCodeToFrontend(bookingJson['dressCode']),
              cars: bookingJson['carCount'],
              pickupLocation: bookingJson['pickupLocation'],
              pickupDateTime: DateTime.parse(bookingJson['pickupDate']),
              durationHours: bookingJson['duration'],
              price: bookingJson['totalPrice'].toDouble(),
              status: _mapStringToBookingStatus(bookingJson['status']),
              createdAt: DateTime.parse(bookingJson['createdAt']),
            );
          }).toList();
        }
      }

      debugPrint('Failed to get user bookings: ${response.statusCode}');
      return [];
    } catch (e) {
      debugPrint('Error getting user bookings: $e');
      return [];
    }
  }

  // Helper method to map string status to BookingStatus enum
  BookingStatus _mapStringToBookingStatus(String status) {
    switch (status) {
      case 'pending':
        return BookingStatus.pending;
      case 'confirmed':
        return BookingStatus.confirmed;
      case 'in_progress':
        return BookingStatus.confirmed; // Map to confirmed since inProgress doesn't exist
      case 'completed':
        return BookingStatus.completed;
      case 'cancelled':
        return BookingStatus.cancelled;
      case 'rejected':
        return BookingStatus.cancelled; // Map to cancelled since rejected doesn't exist
      default:
        return BookingStatus.pending;
    }
  }

  // Get a specific booking by ID
  Future<Booking?> getBookingById(String token, String bookingId) async {
    try {
      // Removed simulation delay
      
      // In a real app, this would fetch the booking from the backend
      // For now, we'll return a mock booking
      final random = Random();
      
      return Booking(
        id: bookingId,
        userId: '123456',
        protectees: random.nextInt(3) + 1,
        protectors: random.nextInt(2) + 1,
        dressCode: ['Business Casual', 'Business Formal', 'Operator', 'Tactical Casual'][random.nextInt(4)],
        cars: random.nextInt(2) + 1,
        pickupLocation: 'Taj Mahal Palace, Mumbai',
        pickupDateTime: DateTime.now().add(const Duration(days: 2)),
        durationHours: (random.nextInt(4) + 1) * 2, // 2, 4, 6, or 8 hours
        price: 5000 + random.nextInt(5000).toDouble(),
        status: BookingStatus.pending,
        createdAt: DateTime.now().subtract(const Duration(hours: 2)),
      );
    } catch (e) {
      debugPrint('Error getting booking by ID: $e');
      return null;
    }
  }

  // Update booking status (for admin)
  Future<bool> updateBookingStatus(String token, String bookingId, BookingStatus newStatus) async {
    try {
      // In a real app, this would update the booking status in the backend
      // For now, we'll just return success
      return true;
    } catch (e) {
      debugPrint('Error updating booking status: $e');
      return false;
    }
  }

  // Get all bookings (for admin)
  Future<List<Booking>> getAllBookings(String token) async {
    try {
      // In a real app, this would fetch all bookings from the backend
      // For now, we'll return mock bookings
      final random = Random();
      final List<Booking> mockBookings = [];
      
      // Generate 10 mock bookings with different statuses
      final statuses = BookingStatus.values;
      final locations = [
        'Taj Mahal Palace, Mumbai',
        'The Oberoi, New Delhi',
        'ITC Grand Chola, Chennai',
        'The Leela Palace, Bengaluru',
        'Rambagh Palace, Jaipur',
      ];
      
      final now = DateTime.now();
      
      for (int i = 0; i < 10; i++) {
        final status = statuses[random.nextInt(statuses.length)];
        final location = locations[i % locations.length];
        final daysOffset = i - 5; // Some in past, some in future
        
        mockBookings.add(Booking(
          id: 'booking-${100 + i}',
          userId: 'user-${200 + i % 3}', // Simulate a few different users
          protectees: random.nextInt(3) + 1,
          protectors: random.nextInt(2) + 1,
          dressCode: ['Business Casual', 'Business Formal', 'Operator', 'Tactical Casual'][random.nextInt(4)],
          cars: random.nextInt(2) + 1,
          pickupLocation: location,
          pickupDateTime: DateTime(now.year, now.month, now.day + daysOffset, 10 + random.nextInt(8), 0),
          durationHours: (random.nextInt(4) + 1) * 2, // 2, 4, 6, or 8 hours
          price: 5000 + random.nextInt(5000).toDouble(),
          status: status,
          createdAt: DateTime.now().subtract(Duration(days: random.nextInt(10))),
        ));
      }
      
      return mockBookings;
    } catch (e) {
      debugPrint('Error getting all bookings: $e');
      return [];
    }
  }

  // Cancel a booking
  Future<bool> cancelBooking(String token, String bookingId) async {
    try {
      // In a real app, this would cancel the booking in the backend
      // For now, we'll just return success
      return true;
    } catch (e) {
      debugPrint('Error cancelling booking: $e');
      return false;
    }
  }
}