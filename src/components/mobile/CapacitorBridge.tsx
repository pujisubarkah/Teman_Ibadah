"use client";

import { useEffect } from "react";
import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import { App } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";
import {
  cleanupAdMobListeners,
  initAdMobAndShowBanner,
} from "@/lib/mobile/admob";

/**
 * Handles native Android/Capacitor lifecycle:
 * - StatusBar emerald theming
 * - Hardware Back Button navigation (goes back in history before exiting app)
 * - Google AdMob SDK initialization & bottom banner display
 */
export default function CapacitorBridge() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    let backButtonHandle: PluginListenerHandle | null = null;

    const setupNative = async () => {
      // Configure StatusBar for native mobile
      try {
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: "#047857" });
      } catch {
        // Ignored on Android 15+ edge-to-edge or unsupported environments
      }

      // Handle Android hardware Back Button cleanly
      try {
        backButtonHandle = await App.addListener("backButton", ({ canGoBack }) => {
          const isHome =
            window.location.pathname === "/" ||
            window.location.pathname === "/index.html";

          if (!isHome && canGoBack) {
            window.history.back();
          } else {
            App.exitApp();
          }
        });
      } catch {
        // Ignore if listener cannot be registered
      }

      // Initialize AdMob and show bottom adaptive banner
      await initAdMobAndShowBanner();
    };

    setupNative();

    return () => {
      if (backButtonHandle) {
        backButtonHandle.remove().catch(() => {});
      }
      cleanupAdMobListeners().catch(() => {});
    };
  }, []);

  return null;
}
