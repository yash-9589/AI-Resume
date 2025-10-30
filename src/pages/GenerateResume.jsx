import React, { useState } from "react";
import { FaBrain, FaTrash, FaPaperPlane } from "react-icons/fa";
import { BiBook } from "react-icons/bi";
import { useForm, useFieldArray } from "react-hook-form";
import { FaPlusCircle } from "react-icons/fa";
import Resume from "../components/Resume";
import { generateResume } from "../api/resumeService";
import toast from "react-hot-toast";

const GenerateResume = () => {
  // Initial state structure that matches your form
  const initialData = {
    personalInformation: {
      fullName: "",
      email: "",
      phoneNumber: "",
      location: "",
      linkedin: "",
      gitHub: "",
      portfolio: ""
    },
    summary: "",
    skills: [],
    experience: [],
    education: [],
    certifications: [],
    projects: [],
    achievements: [],
    languages: [],
    interests: [],
  };

  const [data, setData] = useState(initialData);

  const { register, handleSubmit, control, reset, setValue } = useForm({
    defaultValues: initialData,
  });

  const [showFormUI, setShowFormUI] = useState(false);
  const [showResumeUI, setShowResumeUI] = useState(false);
  const [showPromptInput, setShowPromptInput] = useState(true);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  // Field arrays
  const experienceFields = useFieldArray({ control, name: "experience" });
  const educationFields = useFieldArray({ control, name: "education" });
  const certificationsFields = useFieldArray({ control, name: "certifications" });
  const projectsFields = useFieldArray({ control, name: "projects" });
  const achievementsFields = useFieldArray({ control, name: "achievements" });
  const languagesFields = useFieldArray({ control, name: "languages" });
  const interestsFields = useFieldArray({ control, name: "interests" });
  const skillsFields = useFieldArray({ control, name: "skills" });

  // Function to transform backend data to frontend format
  const transformBackendDataToFrontend = (backendData) => {
    console.log("Transforming backend data:", backendData);
    
    // Transform personal information
    const personalInformation = {
      fullName: backendData.personalInfo?.name || "",
      email: backendData.personalInfo?.email || "",
      phoneNumber: backendData.personalInfo?.phone || "",
      location: backendData.personalInfo?.location || "",
      linkedin: backendData.personalInfo?.linkedin || "",
      gitHub: backendData.personalInfo?.github || "",
      portfolio: backendData.personalInfo?.portfolio || ""
    };

    // Transform experience - already an array
    const experience = (backendData.experience || []).map(exp => ({
      jobTitle: exp.title || "",
      company: exp.company || "",
      location: exp.location || "",
      duration: exp.dates || "",
      responsibility: Array.isArray(exp.description) 
        ? exp.description.join("\n") 
        : exp.description || ""
    }));

    // Transform education - handle both single object and array
    let education = [];
    if (backendData.education) {
      if (Array.isArray(backendData.education)) {
        education = backendData.education.map(edu => ({
          degree: edu.degree || "",
          university: edu.university || "",
          location: edu.location || "",
          graduationYear: edu.dates || ""
        }));
      } else {
        // Single object case
        education = [{
          degree: backendData.education.degree || "",
          university: backendData.education.university || "",
          location: backendData.education.location || "",
          graduationYear: backendData.education.dates || ""
        }];
      }
    }

    // Transform skills - handle different structures
    const skills = [];
    if (backendData.skills) {
      if (Array.isArray(backendData.skills)) {
        // If skills is already an array with category structure
        backendData.skills.forEach(skillCategory => {
          if (skillCategory.items && Array.isArray(skillCategory.items)) {
            skillCategory.items.forEach(item => {
              skills.push({
                title: item,
                level: skillCategory.category || "Proficient"
              });
            });
          }
        });
      } else if (typeof backendData.skills === 'object') {
        // If skills is an object with different categories
        Object.entries(backendData.skills).forEach(([category, items]) => {
          if (Array.isArray(items)) {
            items.forEach(item => {
              skills.push({
                title: item,
                level: category.charAt(0).toUpperCase() + category.slice(1)
              });
            });
          }
        });
      }
    }

    // Transform projects - handle both array and single object
    let projects = [];
    if (backendData.projects) {
      if (Array.isArray(backendData.projects)) {
        projects = backendData.projects.map(proj => ({
          title: proj.title || proj.name || "",
          description: proj.description || "",
          technologiesUsed: Array.isArray(proj.technologies) 
            ? proj.technologies.join(", ")
            : proj.technologies || "",
          githubLink: proj.githubLink || proj.github || ""
        }));
      } else {
        // Single object case
        projects = [{
          title: backendData.projects.title || backendData.projects.name || "",
          description: backendData.projects.description || "",
          technologiesUsed: Array.isArray(backendData.projects.technologies)
            ? backendData.projects.technologies.join(", ")
            : backendData.projects.technologies || "",
          githubLink: backendData.projects.githubLink || backendData.projects.github || ""
        }];
      }
    }

    // Transform certifications
    let certifications = [];
    if (backendData.certifications && Array.isArray(backendData.certifications)) {
      certifications = backendData.certifications.map(cert => ({
        title: cert.title || cert.name || "",
        issuingOrganization: cert.issuingOrganization || cert.organization || "",
        year: cert.year || cert.date || ""
      }));
    }

    // Transform interests
    let interests = [];
    if (backendData.interests && Array.isArray(backendData.interests)) {
      interests = backendData.interests.map(interest => ({
        name: typeof interest === 'string' ? interest : interest.name || ""
      }));
    }

    // Transform languages
    let languages = [];
    if (backendData.languages && Array.isArray(backendData.languages)) {
      languages = backendData.languages.map(lang => ({
        name: typeof lang === 'string' ? lang : lang.name || ""
      }));
    }

    // Transform achievements
    let achievements = [];
    if (backendData.achievements && Array.isArray(backendData.achievements)) {
      achievements = backendData.achievements.map(ach => ({
        title: ach.title || ach.name || "",
        year: ach.year || ach.date || "",
        extraInformation: ach.extraInformation || ach.description || ""
      }));
    }

    // Generate a summary if not present
    const summary = backendData.summary || backendData.professionalSummary ||
      `Experienced ${experience[0]?.jobTitle || 'professional'} with expertise in ${skills.slice(0, 3).map(s => s.title).join(', ')}. ${education[0]?.degree ? `Holds a ${education[0].degree} from ${education[0].university}.` : ''}`;

    const transformedData = {
      personalInformation,
      summary,
      skills,
      experience,
      education,
      certifications,
      projects,
      achievements,
      languages,
      interests
    };

    console.log("Transformed data:", transformedData);
    return transformedData;
  };

  // Handle form submit
  const onSubmit = (formData) => {
    console.log("Form Data Submitted:", formData);
    setData({ ...formData });
    setShowFormUI(false);
    setShowPromptInput(false);
    setShowResumeUI(true);
  };

  // Handle generate
  const handleGenerate = async () => {
    if (!description.trim()) {
      toast.error("Please enter a description");
      return;
    }

    try {
      setLoading(true);
      console.log("Sending description:", description);
      
      const response = await generateResume(description);
      console.log("Raw API Response:", response);
      
      // Transform the backend data to match frontend structure
      const transformedData = transformBackendDataToFrontend(response);
      
      // Update state
      setData(transformedData);
      
      // Reset form with new data
      reset(transformedData);
      
      // Clear and re-populate field arrays
      // Clear all arrays first
      experienceFields.remove();
      educationFields.remove();
      skillsFields.remove();
      projectsFields.remove();
      certificationsFields.remove();
      achievementsFields.remove();
      languagesFields.remove();
      interestsFields.remove();
      
      // Append new data to field arrays
      setTimeout(() => {
        transformedData.experience.forEach(exp => experienceFields.append(exp));
        transformedData.education.forEach(edu => educationFields.append(edu));
        transformedData.skills.forEach(skill => skillsFields.append(skill));
        transformedData.projects.forEach(proj => projectsFields.append(proj));
        transformedData.certifications.forEach(cert => certificationsFields.append(cert));
        transformedData.achievements.forEach(ach => achievementsFields.append(ach));
        transformedData.languages.forEach(lang => languagesFields.append(lang));
        transformedData.interests.forEach(int => interestsFields.append(int));
      }, 100);
      
      toast.success("Resume Generated Successfully!", {
        duration: 3000,
        position: "top-center",
      });
      
      // Update UI states
      setShowFormUI(true);
      setShowPromptInput(false);
      setShowResumeUI(false);
      
    } catch (error) {
      console.error("Error generating resume:", error);
      toast.error("Error Generating Resume!");
    } finally {
      setLoading(false);
      setDescription("");
    }
  };

  const handleClear = () => {
    setDescription("");
  };

  const handleReset = () => {
    setShowPromptInput(true);
    setShowFormUI(false);
    setShowResumeUI(false);
    setDescription("");
    setData(initialData);
    reset(initialData);
  };

  const renderInput = (name, label, type = "text") => (
    <div className="form-control w-full mb-4">
      <label className="label">
        <span className="label-text text-base-content">{label}</span>
      </label>
      <input
        type={type}
        {...register(name)}
        className="input input-bordered rounded-xl w-full bg-base-100 text-base-content"
      />
    </div>
  );

  const renderTextarea = (name, label, rows = 4) => (
    <div className="form-control w-full mb-4">
      <label className="label">
        <span className="label-text text-base-content">{label}</span>
      </label>
      <textarea
        {...register(name)}
        className="textarea textarea-bordered w-full bg-base-100 text-base-content"
        rows={rows}
      />
    </div>
  );

  const renderFieldArray = (fields, label, name, keys) => {
    return (
      <div className="form-control w-full mb-4">
        <h3 className="text-xl font-semibold">{label}</h3>
        {fields.fields.map((field, index) => (
          <div key={field.id} className="p-4 rounded-lg mb-4 bg-base-100">
            {keys.map((key) => {
              // Use textarea for description/responsibility fields
              if (key === 'responsibility' || key === 'description' || key === 'extraInformation') {
                return (
                  <div key={key}>
                    {renderTextarea(`${name}.${index}.${key}`, key.charAt(0).toUpperCase() + key.slice(1), 3)}
                  </div>
                );
              }
              return (
                <div key={key}>
                  {renderInput(`${name}.${index}.${key}`, key.charAt(0).toUpperCase() + key.slice(1))}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => fields.remove(index)}
              className="btn btn-error btn-sm mt-2"
            >
              <FaTrash className="w-5 h-5 text-base-content" /> Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            fields.append(
              keys.reduce((acc, key) => ({ ...acc, [key]: "" }), {})
            )
          }
          className="btn btn-secondary btn-sm mt-2 flex items-center"
        >
          <FaPlusCircle className="w-5 h-5 mr-1 text-base-content" /> Add {label}
        </button>
      </div>
    );
  };

  function showFormFunction() {
    return (
      <div className="w-full p-10">
        <h1 className="text-4xl font-bold mb-6 flex items-center justify-center gap-2">
          <BiBook className="text-accent" /> Resume Form
        </h1>
        <div>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 space-y-6 bg-base-200 rounded-lg text-base-content"
          >
            {/* Personal Information */}
            <div>
              <h3 className="text-2xl font-semibold mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderInput("personalInformation.fullName", "Full Name")}
                {renderInput("personalInformation.email", "Email", "email")}
                {renderInput("personalInformation.phoneNumber", "Phone Number", "tel")}
                {renderInput("personalInformation.location", "Location")}
                {renderInput("personalInformation.linkedin", "LinkedIn", "url")}
                {renderInput("personalInformation.gitHub", "GitHub", "url")}
                {renderInput("personalInformation.portfolio", "Portfolio", "url")}
              </div>
            </div>

            {/* Summary */}
            <div>
              <h3 className="text-xl font-semibold">Professional Summary</h3>
              <textarea
                {...register("summary")}
                className="textarea textarea-bordered w-full bg-base-100 text-base-content"
                rows={4}
                placeholder="Brief summary about yourself..."
              />
            </div>

            {/* Dynamic sections */}
            {renderFieldArray(skillsFields, "Skills", "skills", ["title", "level"])}
            {renderFieldArray(experienceFields, "Experience", "experience", [
              "jobTitle",
              "company",
              "location",
              "duration",
              "responsibility",
            ])}
            {renderFieldArray(educationFields, "Education", "education", [
              "degree",
              "university",
              "location",
              "graduationYear",
            ])}
            {renderFieldArray(certificationsFields, "Certifications", "certifications", [
              "title",
              "issuingOrganization",
              "year"
            ])}
            {renderFieldArray(projectsFields, "Projects", "projects", [
              "title",
              "description",
              "technologiesUsed",
              "githubLink",
            ])}
            {renderFieldArray(achievementsFields, "Achievements", "achievements", [
              "title",
              "year",
              "extraInformation"
            ])}

            <div className="flex gap-3 mt-16 p-4 rounded-xl">
              <div className="flex-1">
                {renderFieldArray(languagesFields, "Languages", "languages", ["name"])}
              </div>
              <div className="flex-1">
                {renderFieldArray(interestsFields, "Interests", "interests", ["name"])}
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <button type="submit" className="btn btn-primary">
                Preview Resume
              </button>
              <button type="button" onClick={handleReset} className="btn btn-outline">
                Start Over
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  function ShowInputField() {
    return (
      <div className="bg-base-200 shadow-lg rounded-lg p-10 max-w-2xl w-full text-center">
        <h1 className="text-4xl font-bold mb-6 flex items-center justify-center gap-2">
          <FaBrain className="text-accent" /> AI Resume Description Input
        </h1>
        <p className="mb-4 text-lg text-gray-600">
          Enter a detailed description about yourself to generate your
          professional resume.
        </p>
        <textarea
          disabled={loading}
          className="textarea textarea-bordered w-full h-48 mb-6 resize-none"
          placeholder="Example: I am a Java developer with 2 years of experience in Spring Boot..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex justify-center gap-4">
          <button
            disabled={loading}
            onClick={handleGenerate}
            className="btn btn-primary flex items-center gap-2"
          >
            {loading && <span className="loading loading-spinner"></span>}
            <FaPaperPlane />
            {loading ? "Generating..." : "Generate Resume"}
          </button>
          <button
            onClick={handleClear}
            disabled={loading}
            className="btn btn-secondary flex items-center gap-2"
          >
            <FaTrash /> Clear
          </button>
        </div>
      </div>
    );
  }

  function showResume() {
    return (
      <div>
        <Resume data={data} />
        <div className="flex mt-5 justify-center gap-2">
          <button onClick={handleReset} className="btn btn-accent">
            Generate Another
          </button>
          <button
            onClick={() => {
              setShowPromptInput(false);
              setShowFormUI(true);
              setShowResumeUI(false);
            }}
            className="btn btn-success"
          >
            Edit
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 p-10 flex flex-col gap-3 items-center justify-center font-sans">
      {showFormUI && showFormFunction()}
      {showPromptInput && ShowInputField()}
      {showResumeUI && showResume()}
    </div>
  );
};

export default GenerateResume;