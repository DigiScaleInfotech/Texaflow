import axios from "axios";

export interface LocationResponse<T> {
  success: boolean;
  count: number;
  data: T;
  message?: string;
}

export const locationService = {
  /**
   * Get all Indian states
   */
  async getStates(): Promise<string[]> {
    try {
      const response = await axios.get<LocationResponse<string[]>>(
        "/api/location/states"
      );
      if (response.data.success) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error("Error fetching states:", error);
      return [];
    }
  },

  /**
   * Get districts for a specific state
   */
  async getDistricts(state: string): Promise<string[]> {
    if (!state) return [];

    try {
      const response = await axios.get<LocationResponse<string[]>>(
        `/api/location/districts/${state}`
      );
      if (response.data.success) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error(`Error fetching districts for ${state}:`, error);
      return [];
    }
  },

  /**
   * Get sub-districts for a specific district in a state
   */
  async getSubDistricts(state: string, district: string): Promise<any[]> {
    if (!state || !district) return [];

    try {
      const response = await axios.get<LocationResponse<any[]>>(
        `/api/location/subdistricts/${state}/${district}`
      );
      if (response.data.success) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching sub-districts for ${district} in ${state}:`,
        error
      );
      return [];
    }
  },

  /**
   * Get villages for a specific sub-district in a district and state
   */
  async getVillages(
    state: string,
    district: string,
    subDistrictIndex: number
  ): Promise<any[]> {
    if (!state || !district || subDistrictIndex < 0) return [];

    try {
      const response = await axios.get<LocationResponse<any[]>>(
        `/api/location/villages/${state}/${district}/${subDistrictIndex}`
      );
      if (response.data.success) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error(
        `Error fetching villages for sub-district ${subDistrictIndex} in ${district}, ${state}:`,
        error
      );
      return [];
    }
  },
};
