import * as SQLite from "expo-sqlite";

if (process.env.EXPO_OS === "web") {
  SQLite.configureWeb({});
}

import "expo-router/entry";
