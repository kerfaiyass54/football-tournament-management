package com.kerfaiyassine.player.dtos;
public record PlayerTimelineEntry(String id, String kind, String date, String time,
                                  String title, String subtitle, String status) {}
