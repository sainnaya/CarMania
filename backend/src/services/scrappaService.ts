
const BASE_URL = "https://scrappa.co/api/cardekho/v1";

const getApiKey = () => {
  const key = process.env.SCRAPPA_API_KEY;

  if (!key) {
    throw new Error("SCRAPPA_API_KEY is missing in .env");
  }

  return key;
};

export const fetchScrappa = async (
  endpoint: string,
  params: Record<string, string> = {}
) => {
  const url = new URL(`${BASE_URL}/${endpoint}`);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url, {
    headers: {
      "X-API-KEY": getApiKey(),
      Accept: "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `Scrappa API error: ${response.status} - ${JSON.stringify(data)}`
    );
  }

  return data;
};
