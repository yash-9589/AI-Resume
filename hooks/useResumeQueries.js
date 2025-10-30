import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as resumeAPI from '../src/api/ResumeService.js';
import toast from 'react-hot-toast';

// Query Keys
export const resumeKeys = {
    all: ['resumes'],
    lists: () => [...resumeKeys.all, 'list'],
    list: (filters) => [...resumeKeys.lists(), { filters }],
    details: () => [...resumeKeys.all, 'detail'],
    detail: (id) => [...resumeKeys.details(), id],
    generated: () => [...resumeKeys.all, 'generated'],
};

// Generate Resume Hook
export const useGenerateResume = (options = {}) => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: (description) => resumeAPI.generateResume(description),
        onMutate: async (description) => {
            // Optional: Show loading toast
            console.log('Starting resume generation...');
        },
        onSuccess: (data) => {
            // Cache the generated resume
            queryClient.setQueryData(resumeKeys.generated(), data);
            
            toast.success('Resume Generated Successfully! 🎉', {
                duration: 3000,
                position: 'top-center',
                style: {
                    background: '#10B981',
                    color: '#fff',
                },
            });
            
            // Call custom success handler if provided
            options.onSuccess?.(data);
        },
        onError: (error) => {
            console.error('Error generating resume:', error);
            
            const errorMessage = error.message || 'Failed to generate resume. Please try again.';
            
            toast.error(errorMessage, {
                duration: 5000,
                position: 'top-center',
                style: {
                    background: '#EF4444',
                    color: '#fff',
                },
            });
            
            // Call custom error handler if provided
            options.onError?.(error);
        },
    });
};

// Save Resume Hook
export const useSaveResume = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: (resumeData) => resumeAPI.saveResume(resumeData),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: resumeKeys.lists() });
            toast.success('Resume saved successfully! 💾');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to save resume');
        },
    });
};

// Fetch All Resumes Hook
export const useFetchResumes = () => {
    return useQuery({
        queryKey: resumeKeys.lists(),
        queryFn: resumeAPI.getResumes,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

// Fetch Single Resume Hook
export const useFetchResume = (id) => {
    return useQuery({
        queryKey: resumeKeys.detail(id),
        queryFn: () => resumeAPI.getResumeById(id),
        enabled: !!id,
    });
};

// Update Resume Hook
export const useUpdateResume = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({ id, data }) => resumeAPI.updateResume(id, data),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: resumeKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: resumeKeys.lists() });
            toast.success('Resume updated successfully! ✏️');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update resume');
        },
    });
};

// Delete Resume Hook
export const useDeleteResume = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: (id) => resumeAPI.deleteResume(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: resumeKeys.lists() });
            toast.success('Resume deleted successfully! 🗑️');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to delete resume');
        },
    });
};

// Get cached generated resume
export const useGeneratedResume = () => {
    const queryClient = useQueryClient();
    return queryClient.getQueryData(resumeKeys.generated());
};