export const getCountryName = (
  countryCode: string,
  locale: string | undefined = "en"
) => {
  try {
    const regionNames = new Intl.DisplayNames([locale], { type: "region" })
    return regionNames.of(countryCode)
  } catch {
    return countryCode
  }
}
