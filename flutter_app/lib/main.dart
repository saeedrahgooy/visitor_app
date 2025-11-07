import 'package:flutter/material.dart';
import 'package:visitor_app/customers_page.dart';

import 'login_page.dart';

void main() => runApp(VisitorApp());

class VisitorApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      locale: const Locale('fa'), // زبان فارسی
      builder: (context, child) {
        return Directionality(
          textDirection: TextDirection.rtl, // راست‌چین کردن کل پروژه
          child: child!,
        );
      },
      title: ' ویزیتور من',
      theme: ThemeData(primarySwatch: Colors.blue),
      home: LoginPage(),
    );
  }
}

