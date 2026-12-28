
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const CareerContext = createContext(null);

export function CareerProvider({ children }) {
  const [careerProfile, setCareerProfile] = useState({
    originalResume: "",
    createdResume: "",
     uploadedResumeName: "",
    jobDescription: "",
    analysis: null
  });

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("careerProfile");

      if (saved) {
        setCareerProfile(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Profile loading error:", error);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        "careerProfile",
        JSON.stringify(careerProfile)
      );
    }
  }, [careerProfile, loaded]);

  const saveCareerProfile = (data) => {
    setCareerProfile((previous) => ({
      ...previous,
      ...data
    }));
  };

  return (
    <CareerContext.Provider
      value={{
        careerProfile,
        saveCareerProfile,
        loaded
      }}
    >
      {children}
    </CareerContext.Provider>
  );
}

export function useCareer() {
  const context = useContext(CareerContext);

  if (!context) {
    throw new Error(
      "useCareer must be used inside CareerProvider"
    );
  }

  return context;
}
