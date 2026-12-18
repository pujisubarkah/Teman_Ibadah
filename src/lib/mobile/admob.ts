import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  MaxAdContentRating,
  type AdMobBannerSize,
  type BannerAdOptions,
} from "@capacitor-community/admob";

// Google Official Android Test Banner Ad Unit ID
const ANDROID_TEST_BANNER_ID = "ca-app-pub-3940256099942544/6300978111";

// Iklan dimatikan secara default sampai NEXT_PUBLIC_ADMOB_ENABLED="true" diatur di .env.local
const isAdMobEnabled = process.env.NEXT_PUBLIC_ADMOB_ENABLED === "true";
const isTestingMode = process.env.NEXT_PUBLIC_ADMOB_TESTING !== "false";

function getBannerAdUnitId(): string {
  if (isTestingMode) {
    return ANDROID_TEST_BANNER_ID;
  }
  return (
    process.env.NEXT_PUBLIC_ADMOB_ANDROID_BANNER_ID?.trim() ||
    ANDROID_TEST_BANNER_ID
  );
}

function setBannerHeightCssVar(heightDp: number) {
  if (typeof document === "undefined") return;
  const safeHeight = Math.max(0, Math.round(heightDp));
  document.documentElement.style.setProperty(
    "--admob-banner-height",
    `${safeHeight}px`
  );
}

let initialized = false;
let bannerVisible = false;
let sizeListenerHandle: PluginListenerHandle | null = null;

/**
 * Initialize Google AdMob SDK and show bottom adaptive banner on native Android/iOS.
 * Safely no-ops on standard web browsers.
 */
export async function initAdMobAndShowBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform() || !isAdMobEnabled) {
    return;
  }

  try {
    if (!initialized) {
      await AdMob.initialize({
        initializeForTesting: isTestingMode,
        maxAdContentRating: MaxAdContentRating.General,
      });
      initialized = true;
    }

    // Request UMP consent info if configured in AdMob console (safe fallback if not set up yet)
    try {
      const consentInfo = await AdMob.requestConsentInfo();
      if (
        consentInfo.isConsentFormAvailable &&
        consentInfo.status === AdmobConsentStatus.REQUIRED
      ) {
        await AdMob.showConsentForm();
      }
    } catch {
      // Consent form is optional until configured in AdMob Console
    }

    if (!sizeListenerHandle) {
      sizeListenerHandle = await AdMob.addListener(
        BannerAdPluginEvents.SizeChanged,
        (size: AdMobBannerSize) => {
          setBannerHeightCssVar(size.height || 0);
        }
      );
    }

    if (!bannerVisible) {
      const options: BannerAdOptions = {
        adId: getBannerAdUnitId(),
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: isTestingMode,
      };

      await AdMob.showBanner(options);
      bannerVisible = true;
    }
  } catch (error) {
    console.warn("AdMob banner initialization skipped:", error);
  }
}

export async function hideAdMobBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform() || !bannerVisible) return;
  try {
    await AdMob.hideBanner();
    bannerVisible = false;
    setBannerHeightCssVar(0);
  } catch {
    // Ignore errors when hiding banner
  }
}

export async function cleanupAdMobListeners(): Promise<void> {
  if (sizeListenerHandle) {
    try {
      await sizeListenerHandle.remove();
    } catch {
      // Ignore cleanup errors
    }
    sizeListenerHandle = null;
  }
}
