export const formatDate = (date: Date | string, format: string): string => {
    const options: Intl.DateTimeFormatOptions = {};
    
    if (format.includes("YYYY")) {
        options.year = "numeric";
    }
    if (format.includes("MM")) {
        options.month = "2-digit";
    } else if (format.includes("MMM")) {
        options.month = "short";
    } else if (format.includes("MMMM")) {
        options.month = "long";
    }
    if (format.includes("DD")) {
        options.day = "2-digit";
    } else if (format.includes("D")) {
        options.day = "numeric";
    }
    
    return new Date(date).toLocaleDateString(undefined, options);
    }
