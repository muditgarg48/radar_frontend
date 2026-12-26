// Model output arrives as lists with stray spaces and empty entries ("a; b;" split on ";"): trim and drop the blanks.
export default function clean(values) {
    return (values || []).map((value) => String(value).trim()).filter(Boolean);
}
