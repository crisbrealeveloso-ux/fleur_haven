import React from "react";
import { Platform, View, StatusBar } from "react-native";
import { WebView } from "react-native-webview";

export default function App() {
  // WEB VERSION
  if (Platform.OS === "web") {
    window.location.href = "http://localhost/fleur_haven";
    return null;
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />

      <WebView
        source={{ uri: "http://10.10.59.72/fleur_haven" }}
        style={{ flex: 1 }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scalesPageToFit={true}
        setBuiltInZoomControls={false}
        injectedJavaScript={`
          const meta = document.createElement('meta');
          meta.setAttribute('name', 'viewport');
          meta.setAttribute(
            'content',
            'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
          );
          document.getElementsByTagName('head')[0].appendChild(meta);
          true;
        `}
      />
    </View>
  );
}
