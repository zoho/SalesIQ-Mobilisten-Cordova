import exec = require("cordova/exec"); // No I18N
import { serviceName, isFunction } from "../core"; // No I18N
import type { SuccessCallback, ErrorCallback } from "../core";
import type { ResourceType } from "../types";

// ─── Knowledge Base models ─────────────────────────────────────────────────────
// They mirror the native Android models: the Resource sealed class (Article and FAQ, with the nested
// Category, Language, User, Stats, and Action), ResourceCategory, and ResourceDepartment. The
// 8.x `Resource` name already holds the resource-type constants, so the union is SalesIQResource.

/** The category that a resource belongs to. */
export interface ResourceCategoryInfo {
  /** The unique ID of the category. */
  id?: string;
  /** The name of the category. */
  name?: string;
}

/** The language that a resource is written in. */
export interface ResourceLanguage {
  /** The language code, such as "en". */
  code?: string;
  /** The unique ID of the language. */
  id?: string;
}

/** A person linked to a resource, such as the one who created it or last changed it. */
export interface ResourceUser {
  /** The person's display name. */
  displayName?: string;
  /** The person's email address. */
  email?: string;
  /** The person's unique ID. */
  id: string;
  /** The web address of the person's profile picture. */
  imageUrl?: string;
  /** The person's name. */
  name?: string;
}

/** How visitors have used a resource. */
export interface ResourceStats {
  /** The number of dislikes, or -1 if it is not available. */
  disliked: number;
  /** The number of likes, or -1 if it is not available. */
  liked: number;
  /** The number of times the resource was used, or -1 if it is not available. */
  used: number;
  /** The number of views, or -1 if it is not available. */
  viewed: number;
}

/** The rating that a visitor gave a resource. */
export type ResourceAction = "liked" | "disliked";

/** The fields that every Knowledge Base resource has. */
export interface ResourceBase {
  /** The unique ID of the resource. */
  id: string;
  /** The category that the resource belongs to, if any. */
  category?: ResourceCategoryInfo;
  /** The ID of the department that the resource belongs to. */
  departmentId?: string;
  /** The language that the resource is written in. */
  language?: ResourceLanguage;
  /** The person who created the resource. */
  creator?: ResourceUser;
  /** The person who last changed the resource. */
  modifier?: ResourceUser;
  /** When the resource was created, in milliseconds since the Unix epoch. */
  createdTime?: number;
  /** When the resource last changed, in milliseconds since the Unix epoch. */
  modifiedTime?: number;
  /** The public web address of the resource, if it is published. */
  publicUrl?: string;
  /** How visitors have used the resource, such as views and likes. */
  stats?: ResourceStats;
  /** The rating that the current visitor gave the resource, if any. */
  ratedType?: ResourceAction;
  /** The title of the resource. */
  title?: string;
}

/** A Knowledge Base article. */
export interface ResourceArticle extends ResourceBase {
  /** Always `ARTICLE`. */
  type: "ARTICLE";
  /** The body of the article. The resources that {@link KnowledgeBase.getResources} returns leave it out. */
  content?: string;
}

/** A Knowledge Base FAQ. Its `title` is the `defaultQuestion`. */
export interface ResourceFAQ extends ResourceBase {
  /** Always `FAQ`. */
  type: "FAQ";
  /** The main wording of the question. */
  defaultQuestion?: string;
  /** Other ways of asking the same question. Android only: iOS does not provide them. */
  questions?: string[];
  /** The answer to the question. */
  answer?: string;
}

/**
 * A Knowledge Base resource, which is an article or an FAQ. Check its `type` to find out which one it
 * is. It matches the native `Resource` sealed class on Android.
 */
export type SalesIQResource = ResourceArticle | ResourceFAQ;

/** A Knowledge Base category, as {@link KnowledgeBase.getCategories} returns it. */
export interface ResourceCategory {
  /** The unique ID of the category. */
  id: string;
  /** The number of resources in the category, or -1 if it is not available. */
  count: number;
  /** When a resource in the category last changed, in milliseconds since the Unix epoch. */
  resourceModifiedTime?: number;
  /** The number of child categories, or -1 if it is not available. */
  childrenCount: number;
  /** The ID of the department that the category belongs to. */
  departmentId?: string;
  /** The position of the category in the list, or -1 if it is not available. */
  order: number;
  /** The ID of the parent category, if any. */
  parentCategoryId?: string;
  /** The name of the category. */
  name?: string;
}

/** A department that owns Knowledge Base resources. */
export interface ResourceDepartment {
  /** The unique ID of the department. */
  id: string;
  /** The name of the department. */
  name: string;
}

/** The value that {@link KnowledgeBase.getResources} gives its success callback. */
export interface ResourcesResult {
  /** The page of resources. */
  resources: SalesIQResource[];
  /** `true` when there are more resources than the page limit that you requested. */
  moreDataAvailable: boolean;
}

/**
 * The body of the resource events: RESOURCE_OPENED, RESOURCE_CLOSED, RESOURCE_LIKED, and
 * RESOURCE_DISLIKED.
 */
export interface KnowledgeBaseResourceEvent {
  /** The resource type, one of {@link Resource}. */
  type: ResourceType;
  /** The resource. */
  resource: SalesIQResource;
}

/** The overloads of {@link KnowledgeBase.getSingleResource}. */
export interface KnowledgeBaseGetSingleResourceFunction {
  /** Fetches a single resource. This is the 8.x form. */
  (type: ResourceType, id: string, success?: (resource: SalesIQResource) => void, error?: ErrorCallback): void;
  /** Fetches a single resource, optionally falling back to the default language (Android only). */
  (
    type: ResourceType,
    id: string,
    shouldFallbackToDefaultLanguage?: boolean,
    success?: (resource: SalesIQResource) => void,
    error?: ErrorCallback
  ): void;
}

/** The overloads of {@link KnowledgeBase.getResources}. */
export interface KnowledgeBaseGetResourcesFunction {
  /** Fetches a page of resources. This is the 8.x form. */
  (
    type: ResourceType,
    departmentId?: string | null,
    parentCategoryId?: string | null,
    page?: number,
    limit?: number,
    searchKey?: string | null,
    success?: (result: ResourcesResult) => void,
    error?: ErrorCallback
  ): void;
  /** Fetches a page of resources, optionally with the resources of child categories (Android only). */
  (
    type: ResourceType,
    departmentId?: string | null,
    parentCategoryId?: string | null,
    page?: number,
    limit?: number,
    searchKey?: string | null,
    includeChildCategoryResources?: boolean,
    success?: (result: ResourcesResult) => void,
    error?: ErrorCallback
  ): void;
}

/**
 * Namespace for the knowledge base — controlling resource visibility and categorization,
 * fetching resources and categories, and opening individual resources ({@link Resource}). Each
 * resource is a {@link SalesIQResource}, the same as on Android: an article (type `ARTICLE`) with
 * `title` and `content`, or an FAQ (type `FAQ`) with `title`, `defaultQuestion`, `questions`, and
 * `answer`.
 */
export const KnowledgeBase = {
  /**
   * Checks whether the given knowledge-base resource type is enabled.
   * @param {string} type One of {@link Resource}.
   * @param {Function} [success] Called with whether the resource type is enabled: true or false on
   *   iOS, and the string "true" or "false" on Android.
   * @param {Function} [error] Called with a { code, message } object on failure.
   */
  isEnabled(type: ResourceType, success?: SuccessCallback, error?: ErrorCallback): void {
    exec(success, error, serviceName, "isKnowledgeBaseEnabled", [type]); // No I18N
  },
  /**
   * Sets whether the given knowledge-base resource type is visible.
   * @param {string} type One of {@link Resource}.
   * @param {boolean} shouldShow Whether the resource type is shown.
   */
  setVisibility: function (type: ResourceType, shouldShow: boolean) {
    exec(null, null, serviceName, "setKnowledgeBaseVisibility", // No I18N
      [type, shouldShow]);
  },
  /**
   * Sets whether the given knowledge-base resource type is grouped by category.
   * @param {string} type One of {@link Resource}.
   * @param {boolean} shouldCategorize Whether resources are categorized.
   */
  categorize: function (type: ResourceType, shouldCategorize: boolean) {
    exec(null, null, serviceName, "categorizeKnowledgeBase", // No I18N
      [type, shouldCategorize]);
  },
  /**
   * Sets whether resources from all departments are combined for the given type.
   * @param {string} type One of {@link Resource}.
   * @param {boolean} merge Whether department resources are combined.
   */
  combineDepartments: function (type: ResourceType, merge: boolean) {
    exec(null, null, serviceName, "combineKnowledgeBaseDepartments", // No I18N
      [type, merge]);
  },
  /**
   * Sets how many recently viewed resources are retained.
   * @param {number} limit The maximum number of recently viewed resources.
   */
  setRecentlyViewedCount: function (limit: number) {
    exec(null, null, serviceName, "setKnowledgeBaseRecentlyViewedCount", // No I18N
      [limit]);
  },
  /**
   * Fetches the departments that own knowledge-base resources.
   * @param {Function} [success] Called with the array of departments.
   * @param {Function} [error] Called with a { code, message } object on failure.
   */
  getResourceDepartments(success?: (departments: ResourceDepartment[]) => void, error?: ErrorCallback): void {
    exec(success, error, serviceName, "getKnowledgeBaseResourceDepartments", []); // No I18N
  },
  /**
   * Opens a knowledge-base resource by ID.
   * @param {string} type One of {@link Resource}.
   * @param {string} id The resource ID to open.
   * @param {Function} [success] Called when the resource is opened.
   * @param {Function} [error] Called with a { code, message } object on failure.
   */
  open(type: ResourceType, id: string, success?: SuccessCallback, error?: ErrorCallback): void {
    exec(success, error, serviceName, "openKnowledgeBase", [type, id]); // No I18N
  },
  /**
   * Fetches a single knowledge-base resource by ID.
   * @param {string} type One of {@link Resource}.
   * @param {string} id The resource ID to fetch.
   * @param {boolean} [fallbackOrSuccess] Pass `true` to get the resource in the default language
   *   when it is not available in the current language. The default is `true`. This works only on
   *   Android. In the 8.x form, getSingleResource(type, id, success, error), this position holds
   *   the success callback instead, and a function here is treated as that callback.
   * @param {Function} [successOrError] Called with the resource. In the 8.x form, this position
   *   holds the error callback.
   * @param {Function} [error] Called with a { code, message } object on failure.
   */
  getSingleResource: function (
    type: ResourceType,
    id: string,
    fallbackOrSuccess?: boolean | SuccessCallback,
    successOrError?: SuccessCallback | ErrorCallback,
    error?: ErrorCallback
  ): void {
    // 8.x form: (type, id, success, error). Current form: (type, id, fallback, success, error).
    const isLegacy = isFunction(fallbackOrSuccess);
    const shouldFallbackToDefaultLanguage = isLegacy ? undefined : (fallbackOrSuccess as boolean | undefined);
    const success = (isLegacy ? fallbackOrSuccess : successOrError) as SuccessCallback | undefined;
    const onError = (isLegacy ? successOrError : error) as ErrorCallback | undefined;
    exec(success, onError, serviceName, "getKnowledgeBaseSingleResource", // No I18N
      [type, id, shouldFallbackToDefaultLanguage]);
  } as KnowledgeBaseGetSingleResourceFunction,
  /**
   * Fetches a page of knowledge-base resources with optional filters.
   * @param {string} type One of {@link Resource}.
   * @param {string} [departmentId] Filter by department ID.
   * @param {string} [parentCategoryId] Filter by parent category ID.
   * @param {number} [page] The 1-based page number (defaults to 1).
   * @param {number} [limit] The page size (defaults to 99).
   * @param {string} [searchKey] A search term to filter resources.
   * @param {boolean} [includeChildOrSuccess] When you pass a parent category, pass `true` to also
   *   get the resources of its child categories. The default is `false`. This works only on
   *   Android. In the 8.x form, getResources(type, departmentId, parentCategoryId, page, limit,
   *   searchKey, success, error), this position holds the success callback instead, and a function
   *   here is treated as that callback.
   * @param {Function} [successOrError] Called with { resources, moreDataAvailable }. In the 8.x
   *   form, this position holds the error callback.
   * @param {Function} [error] Called with a { code, message } object on failure.
   */
  getResources: function (
    type: ResourceType,
    departmentId: string | null = null,
    parentCategoryId: string | null = null,
    page: number = 1,
    limit: number = 99,
    searchKey: string | null = null,
    includeChildOrSuccess?: boolean | SuccessCallback,
    successOrError?: SuccessCallback | ErrorCallback,
    error?: ErrorCallback
  ): void {
    // 8.x form: (..., searchKey, success, error). Current form: (..., searchKey, include, success, error).
    const isLegacy = isFunction(includeChildOrSuccess);
    const includeChildCategoryResources = isLegacy ? undefined : (includeChildOrSuccess as boolean | undefined);
    const success = (isLegacy ? includeChildOrSuccess : successOrError) as SuccessCallback | undefined;
    const onError = (isLegacy ? successOrError : error) as ErrorCallback | undefined;
    exec(success, onError, serviceName, "getKnowledgeBaseResources", // No I18N
      [type, departmentId, parentCategoryId, page, limit, searchKey, includeChildCategoryResources]);
  } as KnowledgeBaseGetResourcesFunction,
  /**
   * Fetches knowledge-base categories with optional filters.
   * @param {string} type One of {@link Resource}.
   * @param {string} [departmentId] Filter by department ID.
   * @param {string} [parentCategoryId] Filter by parent category ID.
   * @param {Function} [success] Called with the array of categories.
   * @param {Function} [error] Called with a { code, message } object on failure.
   */
  getCategories(
    type: ResourceType,
    departmentId: string | null = null,
    parentCategoryId: string | null = null,
    success?: (categories: ResourceCategory[]) => void,
    error?: ErrorCallback
  ): void {
    exec(success, error, serviceName, "getKnowledgeBaseCategories", // No I18N
      [type, departmentId, parentCategoryId]);
  }
};
