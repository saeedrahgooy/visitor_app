import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';


class AddCustomerPage extends StatefulWidget {
  @override
  _AddCustomerPageState createState() => _AddCustomerPageState();
}

class _AddCustomerPageState extends State<AddCustomerPage> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _phoneController = TextEditingController();
  final TextEditingController _addressController = TextEditingController();

  void _saveCustomer() async {
    if (_formKey.currentState!.validate()) {
      final newCustomer = {
        'name': _nameController.text,
        'phone': _phoneController.text,
        'address': _addressController.text,
      };

      try {
        final prefs = await SharedPreferences.getInstance();
        final token = prefs.getString('token');

        if (token == null) {
          ScaffoldMessenger.of(
            context,
          ).showSnackBar(SnackBar(content: Text('توکن یافت نشد')));
          return;
        }

        final response = await http.post(
          Uri.parse('http://localhost:3000/api/customers'),
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer $token',
          },
          body: jsonEncode(newCustomer),
        );

        if (response.statusCode == 200 || response.statusCode == 201) {
          final data = jsonDecode(response.body);
          Navigator.pop(context, data['customer']);
        } else {
          print('پاسخ سرور: ${response.body}');
          ScaffoldMessenger.of(
            context,
          ).showSnackBar(SnackBar(content: Text('خطا در ذخیره مشتری')));
        }
      } catch (e) {
        print('خطا در ارتباط: $e');
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('ارتباط با سرور برقرار نشد')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('افزودن مشتری جدید')),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _formKey,
          child: ListView(
            children: [
              TextFormField(
                controller: _nameController,
                decoration: InputDecoration(labelText: 'نام مشتری'),
                validator: (value) =>
                    value!.isEmpty ? 'نام مشتری را وارد کنید' : null,
              ),
              SizedBox(height: 12),
              TextFormField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                decoration: InputDecoration(labelText: 'شماره تماس'),
                validator: (value) =>
                    value!.isEmpty ? 'شماره تماس را وارد کنید' : null,
              ),
              SizedBox(height: 12),
              TextFormField(
                controller: _addressController,
                decoration: InputDecoration(labelText: 'آدرس'),
                validator: (value) =>
                    value!.isEmpty ? 'آدرس را وارد کنید' : null,
              ),
              SizedBox(height: 24),
              ElevatedButton(
                onPressed: _saveCustomer,
                child: Text('ذخیره مشتری'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
