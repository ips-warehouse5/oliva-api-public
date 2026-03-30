export const validateSlug = (value: string, helpers: any) => {
    if (!value) return value; // allow null / empty if optional

    const slugRegex = /^[a-z]+(?:-[a-z]+)*$/;

    if (!slugRegex.test(value)) {
        return helpers.error("slug.invalid");
    }

    return value; // valid slug
};
