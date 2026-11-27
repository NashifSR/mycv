"use client";

import { useCallback } from "react";
import useAssets from "../useAssets";

const useCreate = (options = {}) => {
    const {
        createAsset,
        loading,
        error,
    } = useAssets(options);

    const create = useCallback(
        async ({
            type,
            businessType,
            access = [],
            data = {},
        }) => {
            return await createAsset({
                type,
                businessType,
                access,
                data,
            });
        },
        [createAsset]
    );

    return {
        create,
        loading,
        error,
    };
};

export default useCreate;
