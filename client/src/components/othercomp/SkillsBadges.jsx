import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Predefined popular skills
const POPULAR_SKILLS = [
    "Web Developer", "App Developer", "Data Analyst", "UI/UX Designer",
    "Full Stack Developer", "Frontend Developer", "Backend Developer",
    "DevOps Engineer", "Data Scientist", "Machine Learning Engineer",
    "Cloud Architect", "Mobile Developer", "Game Developer",
    "Blockchain Developer", "AI Engineer", "Cybersecurity Expert",
    "QA Engineer", "Product Manager", "Business Analyst",
    "Digital Marketing", "Content Writer", "SEO Specialist",
    "Graphic Designer", "Video Editor", "3D Artist"
];

const SkillsBadges = ({ skills, onChange, maxSkills = 10 }) => {
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [customSkill, setCustomSkill] = useState("");

    const addSkill = (skill) => {
        if (skills.length >= maxSkills) {
            alert(`Maximum ${maxSkills} skills allowed`);
            return;
        }
        
        const trimmedSkill = skill.trim();
        if (trimmedSkill && !skills.includes(trimmedSkill)) {
            onChange([...skills, trimmedSkill]);
        }
        setCustomSkill("");
        setSearchQuery("");
        setOpen(false);
    };

    const removeSkill = (skillToRemove) => {
        onChange(skills.filter(s => s !== skillToRemove));
    };

    const filteredSkills = POPULAR_SKILLS.filter(
        skill => !skills.includes(skill) && 
                 skill.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-3">
            {/* Display selected skills */}
            {skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                        <Badge
                            key={skill}
                            variant="secondary"
                            className="pl-3 pr-2 py-1.5 bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-100 border border-orange-300 dark:border-orange-700"
                        >
                            {skill}
                            <button
                                onClick={() => removeSkill(skill)}
                                className="ml-2 hover:bg-orange-200 dark:hover:bg-orange-800 rounded-full p-0.5"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}

            {/* Add skill section */}
            <div className="flex gap-2">
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            disabled={skills.length >= maxSkills}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Skill
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-0" align="start">
                        <Command shouldFilter={false}>
                            <CommandInput
                                placeholder="Search or type custom skill..."
                                value={searchQuery}
                                onValueChange={setSearchQuery}
                            />
                            <CommandList>
                                {/* Option to add custom skill */}
                                {searchQuery && !POPULAR_SKILLS.some(s => s.toLowerCase() === searchQuery.toLowerCase()) && (
                                    <CommandGroup heading="Custom">
                                        <CommandItem onSelect={() => addSkill(searchQuery)}>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Add "{searchQuery}"
                                        </CommandItem>
                                    </CommandGroup>
                                )}
                                
                                {/* Popular skills */}
                                {filteredSkills.length > 0 && (
                                    <CommandGroup heading="Popular Skills">
                                        {filteredSkills.map((skill) => (
                                            <CommandItem
                                                key={skill}
                                                onSelect={() => addSkill(skill)}
                                            >
                                                {skill}
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                )}
                                
                                {filteredSkills.length === 0 && !searchQuery && (
                                    <CommandEmpty>No skills available</CommandEmpty>
                                )}
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
                {skills.length}/{maxSkills} skills added
            </p>
        </div>
    );
};

export default SkillsBadges;
